import React, { useEffect, useState } from "react";
import styles from "./RolYetkileriPopup.module.css";

const RoleYetkileriPopup = ({ isOpen, onClose, rolTanimlari, apiAdresi }) => {
  const [roleYetkileriForUser, setRoleYetkileriForUser] = useState([]);
  const [selectedOperationClaimIds, setSelectedOperationClaimIds] = useState(
    [],
  );

  const getOperationClaimsForRole = async (roleId) => {
    try {
      const response = await fetch(
        `${apiAdresi}/RolYetkileri/getallbytanimid/?rolTanimID=${roleId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        },
      );

      const data = await response.json();

      setRoleYetkileriForUser(data);
      console.log("Role Yetkileri:", data);
    } catch (error) {
      console.error("Hata:", error);
    }
  };
  const handleCheckboxChange = (rolYetkiID) => {
    setSelectedOperationClaimIds((prev) => {
      let updated;

      if (prev.includes(rolYetkiID)) {
       
        updated = prev.filter((id) => id !== rolYetkiID);
      } else {
        
        updated = [...prev, rolYetkiID];
      }

      console.log("Güncel state:", updated); 
      return updated;
    });
  };

   const addUserOperationClaim = async () => {
    console.log(selectedOperationClaimIds);
     try {
        const response = await fetch(`${apiAdresi}/UserOperationClaims/adduseroperationclaimsbyids`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                KullaniciID : 1,
                OperationClaimId : selectedOperationClaimIds,
                IzinVerildi : true 
            }),
        });
        const data = await response.json();
        console.log("Response:", data);
     } catch (error) {
         console.error("Hata:", error);
     }
     onClose();
     };
  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.popup}>
        {/* HEADER */}
        <div className={styles.header}>
          <h2>Rol Yetkileri</h2>
          <button onClick={onClose} className={styles.closeBtn}>
            ✕
          </button>
        </div>

        {/* SELECT BOX */}
        <div className={styles.selectContainer}>
          <select
            onChange={(e) => {
              const selected = rolTanimlari.find(
                (x) => x.id === Number(e.target.value),
              );
              if (selected) {
                getOperationClaimsForRole(selected.id);
              }
            }}
            defaultValue=""
          >
            <option value="" disabled>
              Rol seçiniz
            </option>
            {rolTanimlari.map((rol) => (
              <option key={rol.id} value={rol.id}>
                {rol.role}
              </option>
            ))}
          </select>
        </div>

        {/* TABLE */}
        <div className={styles.tableContainer}>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Yetki Adı</th>
                <th>İşlem</th>
              </tr>
            </thead>
            <tbody>
              {roleYetkileriForUser.map((role) => (
                <tr key={role.rolYetkiID}>
                  <td>{role.rolYetkiID}</td>
                  <td>{role.rolTanimAdi}</td>
                  <td>{role.description}</td>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedOperationClaimIds.includes(
                        role.rolYetkiID,
                      )}
                      onChange={() => handleCheckboxChange(role.rolYetkiID)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ALT BUTON */}
        <div className={styles.footer}>
          <button onClick={addUserOperationClaim} className={styles.addAllBtn}>Aktar</button>
        </div>
      </div>
    </div>
  );
};

export default RoleYetkileriPopup;
