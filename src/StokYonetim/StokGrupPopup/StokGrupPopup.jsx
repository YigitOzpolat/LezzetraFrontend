import React, { useState, useRef, useEffect } from "react";
import styles from "./StokGrupPopup.module.css";

// prop'lar aracılığıyla pop-up'ın görünürlüğünü ve kapatma işlevini yönetiyoruz
const StokGrupPopup = ({ isOpen, onClose }) => {
  const [stokGrupAdi, setStokGrupAdi] = useState("");
  const [stokGruplari, setStokGruplari] = useState([]);
  const [secilenUstGrupId, setSecilenUstGrupId] = useState(0); // Varsayılan olarak 0 veya null
  const popupRef = useRef(null);
 
  const API_URL = "http://50.114.185.199:8054/api";

  const token = localStorage.getItem("token");

  // Stok gruplarını API'den çekme
  useEffect(() => {
    const fetchStokGruplari = async () => {
      try {
        const response = await fetch(
          `${API_URL}/StokGruplari/getall`,
          {
            headers: {
              Authorization: `Bearer ${token}`, // Authorization başlığını ekle
            },
          }
        );
        if (!response.ok) {
          throw new Error("Stok grupları yüklenirken bir hata oluştu.");
        }
        const data = await response.json();
        const filteredData = data.filter((grup) => grup.ustGroupId < 0);
        setStokGruplari(filteredData);
      } catch (error) {
        console.error("Fetch hatası:", error);
      }
    };

    if (isOpen) {
      fetchStokGruplari();
    }
  }, [isOpen, token]); // token'ı bağımlılık dizisine ekledik

  // Dışarıya tıklama olayını dinleyerek pop-up'ı kapatma
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  // Kaydetme işlemi
  const handleSave = () => {
    if (stokGrupAdi.trim() === "") {
      alert("Stok grup adı boş bırakılamaz!");
      return;
    }

    addStokGrup();
    setStokGrupAdi("");
    setSecilenUstGrupId(0);
    onClose();
  };

  const addStokGrup = async () => {
    try {
      const yeniStokGrup = {
        stokGrupAdi: stokGrupAdi,
        ustGrupId: secilenUstGrupId,
      };

      const response = await fetch(
        `${API_URL}/StokGruplari/Add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // Authorization başlığını ekle
          },
          body: JSON.stringify(yeniStokGrup),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Kayıt işlemi başarısız oldu: ${errorText}`);
      }

      const result = await response.json();
      console.log("Stok grubu başarıyla eklendi:", result);
      alert("Stok grubu başarıyla eklendi!");
    } catch (error) {
      console.error(error);
    }
  };

  // Pop-up açık değilse bileşeni render etmiyoruz
  if (!isOpen) {
    return null;
  }

  return (
    <div className={styles.popupOverlay}>
      <div className={styles.popup} ref={popupRef}>
        <div className={styles.popupHeader}>
          <h3>Stok Grup Ekle</h3>
          <button className={styles.closeButton} onClick={onClose}>
            &times;
          </button>
        </div>
        <div className={styles.popupContent}>
          <label htmlFor="stokGrupAdi">Stok Grup Adı:</label>
          <input
            id="stokGrupAdi"
            type="text"
            className={styles.input}
            value={stokGrupAdi}
            onChange={(e) => setStokGrupAdi(e.target.value)}
            placeholder="Örn: Kebaplar, Güveçler"
          />
          <label htmlFor="ustGrup">Üst Grup:</label>
          <select
            id="ustGrup"
            className={styles.input}
            value={secilenUstGrupId}
            onChange={(e) => setSecilenUstGrupId(e.target.value)}
          >
            <option value={0}>Üst Grup Seçiniz</option>
            {stokGruplari.map((grup) => (
              <option key={grup.stokGrupId} value={grup.stokGrupId}>
                {grup.stokGrupAdi}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.popupFooter}>
          <button className={styles.cancelBtn} onClick={onClose}>
            İptal
          </button>
          <button className={styles.saveBtn} onClick={handleSave}>
            Kaydet
          </button>
        </div>
      </div>
    </div>
  );
};

export default StokGrupPopup;
