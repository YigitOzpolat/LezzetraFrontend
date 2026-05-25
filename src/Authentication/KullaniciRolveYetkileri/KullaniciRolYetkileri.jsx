import React, { useState, useEffect } from "react";
import styles from "./KullaniciRolYetkileri.module.css";
import RoleYetkileriPopup from "./RolYetkileriPopup/RolYetkileriPopup";

const KullaniciRolYetkileri = () => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const apiAdresi = "http://50.114.185.199:8054/api";

  const [selectedUser, setSelectedUser] = useState(null);

  const [operationClaims, setOperationClaims] = useState([]);

  const [users, setUsers] = useState([]);
  const getKullanicilar = async () => {
    try {
      const response = await fetch(`${apiAdresi}/Kullanicilar/getall`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      });

      const kullanicilar = await response.json();
      console.log('kullanicilar:', kullanicilar);
      console.log('kullanicilar:', kullanicilar);
      console.log('kullanicilar:', kullanicilar);
      setUsers(kullanicilar);
      setSelectedUser(kullanicilar[0]);
    } catch (error) {
      console.error("Hata:", error);
    }
  };

  const [rows, setRows] = useState([]);
  const [rolTanimlari, setRoLTanimlari] = useState([]);

  const getKullaniciRolTanimlari = async () => {
    try {
      const response = await fetch(`${apiAdresi}/RolTanimlari/getall`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      const mappedRoles = data.map((item) => ({
        role: item.rolTanimAdi,
        id: item.rolTanimID,
      }));

      setRoLTanimlari(mappedRoles);
    } catch (error) {
      console.error("Hata:", error);
    }

    ///////////////////////////// KullaniciRolleri -> GetAll
    try {
      const response = await fetch(`${apiAdresi}/KullaniciRolleri/getall`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();
      console.log("KullaniciRolleri data:", data);

      const mappedRows = data.map((item) => ({
        key: Date.now() + Math.random(), // benzersiz olması için

        roleId: item.rolTanimID,
        userId: item.kullaniciID,
      }));

      setRows(mappedRows);
    } catch (error) {
      console.error("Hata:", error);
    }
  };

  const addUserOperationClaim = () => {
    setIsPopupOpen(true);
  };

  const addRow = async (kullaniciId) => {
    setRows((prev) => {
      console.log("Mevcut satirlar:", prev);

      if (!selectedUser) {
        alert("Lütfen önce bir kullanıcı seçiniz");
        return prev;
      }

      // Son satırda role seçilmemişse engelle
      if (prev.length > 0 && !prev[prev.length - 1].roleId) {
        alert("Lütfen önce mevcut satırda rol seçiniz");
        return prev;
      }

      return [
        ...prev,
        {
          key: Date.now(),
          role: "",
          roleId: "",
          userId: selectedUser.kullaniciID,
        },
      ];
    });
  };
  const handleCheckboxToggle = async (claim, isChecked) => {
    console.log([claim.operationClaimID]);
    if (isChecked) {
        try {
        const response = await fetch(`${apiAdresi}/UserOperationClaims/adduseroperationclaimsbyids`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                KullaniciID : selectedUser.kullaniciID,
                OperationClaimId : [claim.operationClaimID],
                IzinVerildi : true 
            }),
        });
        const data = await response.json();
        console.log("Response:", data);
     } catch (error) {
         console.error("Hata:", error);
     }
    } else {
       try {
        const response = await fetch(`${apiAdresi}/UserOperationClaims/adduseroperationclaimsbyids`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                KullaniciID : selectedUser.kullaniciID,
                OperationClaimId : [claim.operationClaimID],
                IzinVerildi : false 
            }),
        });
        const data = await response.json();
        console.log("Response:", data);
     } catch (error) {
         console.error("Hata:", error);
     }
    }
    getOperationClaimsForRole();
  };

  const handleSelectChange = async (key, selectedId) => {
    const selectedRole = rolTanimlari.find((r) => r.id == selectedId);
    setRows((prev) =>
      prev.map((row) =>
        row.key === key
          ? {
              ...row,
              role: selectedRole?.role,
              roleId: selectedRole?.id,
            }
          : row,
      ),
    );

    try {
      const response = await fetch(`${apiAdresi}/KullaniciRolleri/add`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          KullaniciID: selectedUser.kullaniciID,
          RolTanimID: selectedRole.id,
        }),
      });
      const data = await response.json();
      console.log("Rol eklendi:", data);
      if (!response.ok) {
        setRows((prev) => prev.slice(0, -1));
        alert("Kullanici Rolu zaten eklenmis,hata!");
        return;
      }
      if (response.ok) {
        getOperationClaimsForRole();
      }
    } catch (error) {
      console.error("Kullanici Rolu zaten eklenmis,hata!", error);
    }
  };
  const getOperationClaimsForRole = async () => {
    try {
      const response = await fetch(
        `${apiAdresi}/OperationClaims/getClaimsByUserId?kullaniciId=${selectedUser.kullaniciID}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        },
      );
      const data = await response.json();
      const allFalse = data.every((item) => item.izinVerildi === false);

      setOperationClaims(allFalse ? [] : data);
    } catch (error) {
      console.error("Hata:", error);
    }
  };

  useEffect(() => {
    getKullanicilar();
    getKullaniciRolTanimlari();
  }, []);

  useEffect(() => {
    if (selectedUser) {
      getOperationClaimsForRole();
    }
    
  }, [selectedUser]);

  //istege bagli await ile calisma sirasinida kontrol edebiliriz  bu iki useEffect icin

  return (
    <div className={styles.container}>
      <div className={styles.mainContent}>
        {/* Sol Panel: Kullanıcı Bilgileri */}
        <div className={`${styles.panel} ${styles.leftPanel}`}>
          <div className={styles.panelTitle}>Kullanıcı Bilgileri</div>
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>E-Posta</th>
                  <th>Ad Soyad</th>
                  <th>Rol Tanımı</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.kullaniciID}
                    onClick={() => setSelectedUser(user)}
                    style={{
                      backgroundColor:
                        selectedUser.kullaniciID === user.kullaniciID
                          ? "#b1cced"
                          : "transparent", // Hafif mavi
                    }}
                  >
                    <td>{user.ePosta || "-"}</td>
                    <td>
                      {user.ad} {user.soyad}
                    </td>
                    <td>Kullanıcı</td>
                    <td></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={styles.pagination}>
            <span>« ‹ Sayfa 1 / 3 › »</span>
            <button>↻</button>
          </div>
        </div>

        {/* Sağ Panel: Kullanıcı Rol Yetkileri */}
        <div className={`${styles.panel} ${styles.rightPanel}`}>
          <div className={styles.panelTitle}>Kullanici Rol Yetkileri</div>

          <div style={{ height: "150px" }} className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Rol Adı</th>
                </tr>
              </thead>
              <tbody>
                {rows
                  .filter((row) => row.userId == selectedUser.kullaniciID) //kullanaiciId bos olursa patlayabilir
                  .map((row) => (
                    <tr
                      key={row.key}
                      style={{
                        backgroundColor: !row.roleId
                          ? "#e6f7ff"
                          : "transparent",
                      }}
                    >
                      <td>
                        <select
                          value={row.roleId || ""}
                          onChange={(e) =>
                            handleSelectChange(row.key, e.target.value, e)
                          }
                        >
                          <option value="">Seçiniz</option>
                          {rolTanimlari.map((rolTanim) => (
                            <option key={rolTanim.id} value={rolTanim.id}>
                              {rolTanim.role}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Aksiyon Butonları */}
          <div className={styles.iconBar}>
            <button
              onClick={() => addRow(selectedUser.kullaniciID)}
              className={`${styles.iconBtn} ${styles.blueBtn}`}
            >
              ✚
            </button>
            {/*<button onClick={addUserOperationClaim} className={`${styles.iconBtn} ${styles.blueBtn}`}>✚</button> */}

            <button className={`${styles.iconBtn} ${styles.blueBtn}`}>✎</button>
            <button className={`${styles.iconBtn} ${styles.blueBtn}`}>
              🗑
            </button>
          </div>

          {/* Alt Tablo (Yetki Detayları) */}
          <div className={styles.tableWrapper}>
            <table>
              <thead>
                <tr>
                  <th>Yetki Adı</th>
                  <th>İzin Verildi</th>
                  <th>Kaynak</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {operationClaims.map((claim) => (
                  <tr
                    key={claim.operationClaimID}
                    className={claim.isRemovable ? "" : styles.selectedRow}
                  >
                    <td>{claim.yetkiAdi || "-"}</td>
                    <td>
                      <input
                        type="checkbox"
                        checked={claim.izinVerildi}
                        onChange={(e) =>
                          handleCheckboxToggle(claim, e.target.checked)
                        }
                      />{" "}
                      {claim.izinVerildi ? "Evet" : "Hayır"}
                    </td>
                    <td>{claim.kaynak}</td>
                    <td>{/* Butonlar */}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.iconBar}>
            <button
              onClick={addUserOperationClaim}
              className={`${styles.iconBtn} ${styles.blueBtn}`}
            >
              ✎
            </button>
            <button className={`${styles.iconBtn} ${styles.blueBtn}`}>
              🗑
            </button>
          </div>
        </div>
      </div>
      <RoleYetkileriPopup
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)} // Buraya popup'ı kapatma fonksiyonunu ekleyebilirsin
        rolTanimlari={rolTanimlari}
        apiAdresi={apiAdresi}
        // kullaniciId={selectedUser.kullaniciID}
      />
      {/* Alt Kapatma Butonu */}
      <div className={styles.footer}>
        <button className={styles.closeBtn}>✖ Kapat</button>
      </div>
    </div>
  );
};

export default KullaniciRolYetkileri;
