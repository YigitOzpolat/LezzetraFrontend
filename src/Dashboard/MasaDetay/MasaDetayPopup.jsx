import React, { useState } from 'react';
import styles from '../Dashboard.module.css';

const MasaDetayPopup = ({ masa, onClose, onUpdate, deleteMasa }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedMasa, setEditedMasa] = useState({
    masaId: masa.masaId,
    masaAdi: masa.masaAdi || '',
    siraNo: masa.siraNo || '',
    salonId: masa.salonId,
    aktif: masa.aktif,
  });

  if (!masa) {
    return null;
  }

  const handleSave = () => {
    onUpdate(editedMasa);
    setIsEditing(false);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setEditedMasa((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  return (
    <div className={styles.popupOverlay}>
      <div className={styles.popupContent}>
        <button className={styles.closeButton} onClick={onClose}>
          &times;
        </button>
        <h2>Masa Bilgileri</h2>

        {isEditing ? (
          // Düzenleme Modu
          <div className={styles.popupForm}>
            <div className={styles.formGroup}>
              <label>Masa Adı:</label>
              <input type="text" name="masaAdi" value={editedMasa.masaAdi} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label>Masa Numarası:</label>
              <input type="text" name="siraNo" value={editedMasa.siraNo} onChange={handleChange} />
            </div>
            <div className={styles.formGroup}>
              <label>Aktif:</label>
              <input type="checkbox" name="aktif" checked={editedMasa.aktif} onChange={handleChange} />
            </div>
            <div className={styles.buttonGroup}>
              <button className={styles.saveButton} onClick={handleSave}>Kaydet</button>
              <button className={styles.cancelButton} onClick={() => setIsEditing(false)}>İptal</button>
            </div>
          </div>
        ) : (
        
          <div className={styles.popupDetail}>
            <p><strong>Masa Adı:</strong> {masa.masaAdi}</p>
            <p><strong>Masa Numarası:</strong> {masa.siraNo}</p>
            <p><strong>Salon ID:</strong> {masa.salonId}</p>
            <p><strong>Aktiflik Durumu:</strong> {masa.aktif ? "Aktif" : "Pasif"}</p>
            <button className={styles.editButton} onClick={() => setIsEditing(true)}>Düzenle</button>
            <button className={styles.editButton} onClick={()=>{deleteMasa(editedMasa)}}>Sil</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MasaDetayPopup;