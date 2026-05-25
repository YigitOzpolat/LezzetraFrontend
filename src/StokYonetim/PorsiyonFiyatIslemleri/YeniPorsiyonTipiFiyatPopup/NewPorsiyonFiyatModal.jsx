import { useState, useEffect, use } from "react";
import styles from "./NewPorsiyonFiyatModal.module.css";

const NewPorsiyonFiyatModal = ({
 // triggerToPorsiyonFiyatIslemi, //sanirim calismiyor !! porsiyon fiyat işlemi component'ini tetiklemek için fonksiyon
  show,  
  selectedItem,
  setShowNewPorsiyonFiyatModal,
  API_URL,
}) => {
  const [selectedKatsayi, setSelectedKatsayi] = useState("");
  const [fiyat, setFiyat] = useState("");
  const [porsiyonTipleri, setPorsiyonTipleri] = useState([]);

   const getPorsiyonTipleri = async () => {
    const res = await fetch(`${API_URL}/PorsiyonTipleri/getall`);
    const data = await res.json();
    console.log("Porsiyon Tipleri çekildi:", data);
    setPorsiyonTipleri(data);
  };

  useEffect(() => {
    if (show) {
      setFiyat("");
      setSelectedKatsayi("");
    }
  }, [show]);
  
  useEffect(() => {
    getPorsiyonTipleri();
  },[]);
  
  const addStokFiyat = async () => {
    console.log("selected item in addStokFiyat", selectedItem);
    if (!fiyat || !selectedItem) return;

    const payload = {
      StokFiyatId: selectedItem.stokFiyatId,
      StokId: selectedItem.stokId,
      PorsiyonTipId: selectedKatsayi, //asd
      BaslamaTarih: new Date(selectedItem.baslamaTarih).toISOString(),
      BitisTarih: new Date(selectedItem.bitisTarih).toISOString(),
      Fiyat: parseFloat(fiyat),
      StokAdi: selectedItem.stokAdi,
    };
    console.log("Gönderilen payload:", payload);
    try {
      const response = await fetch(`${API_URL}/StokFiyatlari/handlestokfiyat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.text();
      console.log("Ekleme sonucu:", data);

      setShowNewPorsiyonFiyatModal(false);
      
    } catch (err) {
      console.error(err);
    }
  };

  if (!show) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h3>Porsiyon Fiyat Ekle</h3>

        <select
          value={selectedKatsayi}
          onChange={(e) => setSelectedKatsayi(e.target.value)}
          className={styles.input}
        >
          <option value="">Seçiniz</option>
          {porsiyonTipleri.map((item) => (
            <option key={item.porsiyonTipId} value={item.porsiyonTipId}>
              {item.katsayi}
            </option>
          ))}
        </select>

        <input
          type="number"
          value={fiyat}
          onChange={(e) => setFiyat(e.target.value)}
          placeholder="Fiyat gir"
          className={styles.input}
        />

        <div className={styles.buttonGroup}>
          <button onClick={addStokFiyat}>Kaydet</button>
          <button onClick={() => setShowNewPorsiyonFiyatModal(false)}>
            İptal
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewPorsiyonFiyatModal;
