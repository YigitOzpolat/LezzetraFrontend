import React, { useState, useEffect, useRef } from "react";
import styles from "./Authentication.module.css";
import KullaniciRolYetkileri from "./KullaniciRolveYetkileri/KullaniciRolYetkileri";

// Tasarımda kullanmak için basit SVG ikonlar (Kütüphane eklememek için)
const IconPlus = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
    <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
  </svg>
);
const IconEdit = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
  </svg>
);
const IconDelete = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
  </svg>
);
const IconArrowRight = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
    <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z" />
  </svg>
);
const apiAdresi = "http://50.114.185.199:8054/api";
const Authentication = () => {
  // ----------------------------------------------------------------
  // secili role
  const [selectedRole, setSelectedRole] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [roles, setRoles] = useState([]);

  const [selectedClaimIds, setSelectedClaimIds] = useState([]);

  const [rolFocus, setRolFocus] = useState(false);
  const inputRef = useRef(null);

  //secili id leri tutabilmek icin
  const [selectedPermissions, setSelectedPermissions] = useState([]);

  // --- Operation Claims  ---
  const [allPermissions, setAllPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  // --- Operation Claims  ---

  // --- Yetki Tanim ----------------------------------------------------------------------------------
  const [isAddingYetkiTanim, setIsAddingYetkiTanim] = useState(false); // Yeni satır görünsün mü?
  const [isYetkiIslemleri, setIsYetkiIslemleri] = useState(false);

  const [newPerm, setNewPerm] = useState({ name: "", description: "" }); // Input değerleri
  const handleAddClick = () => {
    setIsAddingYetkiTanim(true);
  };

  const handleSave = async () => {
    //asd

    await addYetkiTanimFunction(newPerm);

    setNewPerm({ name: "", description: "" });
  };

  const addYetkiTanimFunction = async (newPerm) => {
    try {
      const response = await fetch(`${apiAdresi}/OperationClaims/add`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Name: newPerm.name,
          Description: newPerm.description,
        }),
      });

      const operationClaimsResponse = await response.json();

      
    } catch (error) {
      console.error("Ekleme hatası:", error);
    }
  };

  // --- Yetki Tanim -----------------------------------------------------------------------------------

  const addRolYetkiByArrow = async (operationClaimIdList) => {
    const payload = {
      rolTanimID: selectedRole.id, // role objesi veya direkt ID
      operationClaimID: [operationClaimIdList], // seçilen yetkiler array'i
    };

    try {
      const response = await fetch(`${apiAdresi}/RolYetkileri/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
         
        setSelectedPermissions([]);
        getRoleList();
      } else {
        console.log("rol yetki eklenemedi");
      }
    } catch (error) {
      console.error("İstek hatası:", error);
    }
  };

  const getRoleList = async () => {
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
      
      setRoles(mappedRoles);
      // setSelectedRole(mappedRoles[0]);
      fetchRoleYetkileri(selectedRole);
    } catch (error) {
      console.error("Hata:", error);
    }
  };

  const deleteRolTanim = async () => {
    try {
      const response = await fetch(
        `${apiAdresi}/RolTanimlari/deletebyroltanimid/?deletebyroltanimid=${selectedRole.id}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data = await response.text();
      
      getRoleList();
    } catch (error) {
      console.error("Hata:", error);
    }
  };

  const [roleYetkileri, setRoleYetkileri] = useState(null);

  const fetchRoleYetkileri = async (selectedRoleForOperationClaims) => {
    try {
      const response = await fetch(
        `${apiAdresi}/RolYetkileri/getallbytanimid/?rolTanimID=${selectedRoleForOperationClaims.id}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data = await response.json();
      
      setRoleYetkileri(data);
    } catch (error) {
      console.error("Hata:", error);
    }
  };

  const setSelectedRoleOperation = async (role) => {
    setSelectedRole(role);
    fetchRoleYetkileri(role);
  };

  const addNewRole = async () => {
    if (!newRoleName.trim()) return;

    try {
      const response = await fetch(`${apiAdresi}/RolTanimlari/add`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rolTanimAdi: newRoleName,
        }),
      });

      const createdRole = await response.json();

      setRoles((prev) => [
        ...prev,
        {
          id: createdRole.rolTanimID,
          role: createdRole.rolTanimAdi,
        },
      ]);

      setNewRoleName("");
      setIsAdding(false);
    } catch (error) {
      console.error("Ekleme hatası:", error);
    }
  };

  const handleCheckboxChange = (id) => {
    // Gelen ID'yi tutarlı olması için Number'a zorluyoruz
    const targetId = Number(id);

    setSelectedClaimIds((prevIds) => {
      // Liste içinde bu ID var mı? (Tip dönüşümü yaparak bak)
      const isAlreadySelected = prevIds.some(
        (existingId) => Number(existingId) === targetId,
      );

      if (isAlreadySelected) {
        // VARSA: Listeden temizle
        return prevIds.filter((existingId) => Number(existingId) !== targetId);
      } else {
        // YOKSA: Listeye ekle
        return [...prevIds, targetId];
      }
    });
    
  };

  const fetchOperationClaims = async () => {
    try {
      const response = await fetch(`${apiAdresi}/OperationClaims/getall`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      setAllPermissions(data);
      setLoading(false);
    } catch (error) {
      console.error("Hata:", error);
    }
  };

  //const getRolYetkiList = async () => {};

  const addRolYetki = async () => {
    // Guard clause
    if (!selectedRole || selectedClaimIds.length === 0) {
      alert("Lütfen bir rol seçin ve en az bir yetki işaretleyin.");
      return;
    }

    const payload = {
      rolTanimID: selectedRole.id, // role objesi veya direkt ID
      operationClaimID: selectedClaimIds, // seçilen yetkiler array'i
    };

    try {
      const response = await fetch(`${apiAdresi}/RolYetkileri/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
         
        setSelectedPermissions([]); // seçimleri temizle
        getRoleList();
      } else {
        console.log("rol yetki eklenemedi");
      }
    } catch (error) {
      console.error("İstek hatası:", error);
    }
  };

  const getFirstUserRoleList = async () => {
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
      setRoles(mappedRoles);
      //    setSelectedRole(mappedRoles[0]);
      fetchRoleYetkileri(mappedRoles[0]);
    } catch (error) {
      console.error("Hata:", error);
    }
  };

  useEffect(() => {
    getFirstUserRoleList();
    fetchOperationClaims();
  }, []);

  // ----------------------------------------------------------------

  return (
    <div className={styles.mainContainer}>
      {/* Üst Sekme Menüsü */}
      <div className={styles.tabHeader}>
        <button onClick={()=>{setIsYetkiIslemleri(true);}} className={`${styles.tabBtn} ${styles.activeTab}`}>
          Yetki İşlemleri
        </button>

        <button onClick={()=>{setIsYetkiIslemleri(false);}} className={`${styles.tabBtn} ${styles.activeTab}`}>
          Kullanıcı Rol ve Yetkileri
        </button>

        {/*   <button className={styles.tabBtn}>Yetki İşlemleri</button>  */}
      </div>

      {isYetkiIslemleri && (
        <div>
          <div className={styles.contentWrapper}>
            {/* SOL PANEL: Yetki Tanımları */}
            <div className={styles.panel + " " + styles.leftPanel}>
              <div className={styles.panelHeader}>Yetki Tanımları</div>
              <div className={styles.tableContainer}>
                <table className={styles.customTable}>
                  <thead>
                    <tr>
                      <th>
                        <input type="checkbox" />
                      </th>
                      <th>Yetki Adi</th>
                      <th>Yetki Aciklamasi</th>
                      <th>İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* YENİ SATIR EKLEME ALANI */}
                    {isAddingYetkiTanim && (
                      <tr className={styles.addingRow}>
                        <td></td>
                        <td>
                          <input
                            type="text"
                            placeholder="Yetki Adı"
                            value={newPerm.name}
                            onChange={(e) =>
                              setNewPerm({ ...newPerm, name: e.target.value })
                            }
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            placeholder="Yetki Açıklaması"
                            value={newPerm.description}
                            onChange={(e) =>
                              setNewPerm({
                                ...newPerm,
                                description: e.target.value,
                              })
                            }
                          />
                        </td>
                        <td>
                          <button
                            onClick={handleSave}
                            className={styles.saveBtn}
                          >
                            onay
                          </button>
                          <button onClick={() => setIsAddingYetkiTanim(false)}>
                            İptal
                          </button>
                        </td>
                      </tr>
                    )}

                    {/* MEVCUT LİSTELEME DÖNGÜSÜ */}
                    {allPermissions.length > 0 ? (
                      allPermissions.map((perm) => (
                        <tr key={perm.id}>
                          <td>
                            <input
                              type="checkbox"
                              // Checkbox'ın işaretli olup olmadığını kontrol etmek için state'i oku
                              checked={selectedClaimIds.includes(perm.id)}
                              // Değişiklik olduğunda nesnenin id'sini fonksiyona gönder
                              onChange={() => handleCheckboxChange(perm.id)}
                            />
                          </td>
                          <td className={styles.codeFont}>{perm.name}</td>
                          <td>{perm.desc || perm.description}</td>
                          <td>
                            <button
                              className={styles.actionBtnRow}
                              onClick={() => addRolYetkiByArrow(perm.id)}
                            >
                              <IconArrowRight />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="100%">Yükleniyor...</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className={styles.panelFooter}>
                <div className={styles.crudActions}>
                  <button
                    className={
                      styles.iconBtn + " " + styles.add
                    } /*Rolyetki add*/
                    onClick={handleAddClick}
                  >
                    <IconPlus />
                  </button>
                  <button className={styles.iconBtn + " " + styles.edit}>
                    <IconEdit />
                  </button>
                  <button className={styles.iconBtn + " " + styles.delete}>
                    <IconDelete />
                  </button>
                </div>
                <button className={styles.primaryBtn} onClick={addRolYetki}>
                  Toplu Aktar
                </button>
              </div>
              {/* El yazısı not yeri  
          <div className={styles.devNote}>Opr. Claims</div>
          */}
            </div>

            {/* SAĞ PANEL: Rol ve Rol Yetkileri */}

            <div className={styles.rightPanelWrapper}>
              {/* ÜST: Rol Tanımları */}
              <div className={styles.panel}>
                <div className={styles.panelHeader}>Roller</div>
                <div
                  className={styles.tableContainer}
                  style={{ height: "200px" }}
                >
                  <table
                    className={
                      styles.customTable + " " + styles.selectableTable
                    }
                  >
                    <thead>
                      <tr>
                        <th>Rol Tanımı</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roles.map((role) => (
                        <tr
                          key={role.id}
                          className={
                            selectedRole?.id === role.id
                              ? styles.selectedRow
                              : ""
                          }
                          onClick={() => setSelectedRoleOperation(role)}
                        >
                          <td>{role.role}</td>
                        </tr>
                      ))}

                      {/* Yeni ekleme satırı */}
                      {isAdding && (
                        <tr>
                          <td>
                            <input
                              type="text"
                              value={newRoleName}
                              ref={inputRef}
                              onChange={(e) => setNewRoleName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  addNewRole();
                                  setRolFocus(false);
                                  inputRef.current?.blur(); // 🔥 kesin focus kaldırır
                                }
                                if (e.key === "Escape") {
                                  setIsAdding(false);
                                  setRolFocus(false);
                                }
                              }}
                              placeholder="Rol adı gir..."
                              style={{ width: "100%" }}
                            />
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div
                  className={styles.panelFooter}
                  style={{ justifyContent: "flex-start" }}
                >
                  <div className={styles.crudActions}>
                    <button
                      className={styles.iconBtn + " " + styles.add}
                      onClick={() => {
                        setIsAdding(true);
                        setRolFocus(true);
                      }}
                    >
                      <IconPlus />
                    </button>
                    <button className={styles.iconBtn + " " + styles.edit}>
                      <IconEdit />
                    </button>
                    <button
                      className={styles.iconBtn + " " + styles.delete}
                      onClick={deleteRolTanim}
                    >
                      <IconDelete />
                    </button>
                  </div>
                </div>
                {/*
            <div className={styles.devNote}>Rol Tanımları</div>
            */}
              </div>

              {/* ALT: Seçili Rolün Yetkileri */}
              <div className={styles.panel}>
                <div className={styles.panelHeader}>Rol Yetkileri</div>
                <div className={styles.tableContainer}>
                  <table className={styles.customTable}>
                    <thead>
                      <tr>
                        <th>İşlem</th>
                        <th>Rol Tanımı</th>
                        <th>Yetki Açıklaması</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roleYetkileri && roleYetkileri.length > 0 ? (
                        roleYetkileri.map((item) => (
                          <tr key={item.rolYetkiID}>
                            <td>{item.rolYetkiID}</td>
                            <td>{item.rolTanimAdi}</td>
                            <td>{item.description ? item.description : "–"}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={3} style={{ textAlign: "center" }}>
                            Yükleniyor veya veri yok
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                {/*}
            <div className={styles.devNote}>Rol Yetkileri</div>
            */}
              </div>
            </div>
          </div>
          {/* Ekran Altı Kapat Butonu */}
          <div className={styles.screenFooter}>
            <div className={styles.activateWindows}>Activate Windows</div>
            <button className={styles.closeBtn}>X Kapat</button>
          </div>
        </div>
      )}

      {!isYetkiIslemleri && (
        <KullaniciRolYetkileri/>
      )}
    </div>
  );
};

export default Authentication;
