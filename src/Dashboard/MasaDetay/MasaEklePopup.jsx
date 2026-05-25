import React, { useState } from "react";
import styles from "../Dashboard.module.css";

const MasaEklePopup = ({ onClose, onAdd }) => {
    const [masaAdi, setMasaAdi] = useState("");
    const [masaNo, setMasaNo] = useState("");
    const [aktif, setAktif] = useState(true);

    const handleSave = () => {
         if (!masaAdi.trim() || !masaNo.trim()) {
            alert("Lütfen Masa Adı ve Masa Numarası alanlarını doldurunuz.");
            return;
        }

        const newMasa = {
            masaAdi,
            masaNo,
            aktif,
        };
        onAdd(newMasa);
    };

    return (
        <div className={styles.popupOverlay}>
            <div className={styles.popupContent}>
                <button className={styles.closeButton} onClick={onClose}>
                    &times;
                </button>
                <h2>Yeni Masa Ekle</h2>
                
                {/* Form etiketi kaldırıldı, yapı standart div'lere çevrildi */}
                <div className={styles.formGroup}>
                    <label>
                        Masa Adı:
                        <input
                            type="text"
                            value={masaAdi}
                            onChange={(e) => setMasaAdi(e.target.value)}
                        />
                    </label>
                </div>
                <div className={styles.formGroup}>
                    <label>
                        Masa Numarası:
                        <input
                            type="text"
                            value={masaNo}
                            onChange={(e) => setMasaNo(e.target.value)}
                        />
                    </label>
                </div>
                <div className={styles.formGroup}>
                    <label>
                        Aktif:
                        <input
                            type="checkbox"
                            checked={aktif}
                            onChange={(e) => setAktif(e.target.checked)}
                        />
                    </label>
                </div>
                
                {/* Kaydet butonu type="button" yapıldı ve onClick eklendi */}
                <button 
                    type="button" 
                    className={styles.submitButton} 
                    onClick={handleSave}
                >
                    Kaydet
                </button>
            </div>
        </div>
    );
};

export default MasaEklePopup;