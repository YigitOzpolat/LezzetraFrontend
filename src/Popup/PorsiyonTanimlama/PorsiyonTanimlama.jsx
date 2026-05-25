import React, { useEffect, useState } from "react";
import styles from "./PorsiyonTanimlama.module.css";

const PorsiyonFiyatEkrani = ({ isOpen, onClose }) => {
  const [porsiyonlar, setPorsiyonlar] = useState([]);
  const [isim, setIsim] = useState("");
  const [katsayi, setKatsayi] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const API = "http://50.114.185.199:8054/api";
  // 🔹 Listeyi getir
  const getAll = async () => {
    const res = await fetch(`${API}/porsiyontipleri/getall`);
    const data = await res.json();

    console.log(data);
    setPorsiyonlar(data);
  };

  useEffect(() => {
    if (isOpen) {
      getAll();
    }
  }, [isOpen]);

  // 🔹 Kaydet (Add veya Update)
  const handleSave = async () => {
    const basePayload = {
      porsiyonAdi: isim,
      katsayi: parseFloat(katsayi),
    };

    // 🔹 Update ise ID ekle
    const payload = selectedId
      ? { ...basePayload, porsiyonTipId: selectedId }
      : basePayload;

    const url = selectedId
      ? `${API}/porsiyontipleri/update`
      : `${API}/porsiyontipleri/add`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    console.log("Kaydetme yanıtı:", response);

    resetForm();
    getAll();
  };

  // 🔹 Edit
  const handleEdit = async (id) => {
    const res = await fetch(
      `${API}/porsiyontipleri/getbyid?porsiyonTipId=${id}`,
    );
    //http://localhost:8055/api/PorsiyonTipleri/getbyid?porsiyonTipId=1
    console.log("Editlenecek ID:", id);

    const data = await res.json();
    console.log(data);
    setSelectedId(data.porsiyonTipId);
    setIsim(data.porsiyonAdi);
    setKatsayi(data.katsayi);
  };

  // 🔹 Sil
  const handleDelete = async (item) => {
    console.log("Silinecek item:", item);
    await fetch(`${API}/porsiyontipleri/delete`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(item),
    });

    getAll();
  };

  const resetForm = () => {
    setSelectedId(null);
    setIsim("");
    setKatsayi("");
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.popup}>
        <h2>Porsiyon Tanımlama</h2>

        {/* INPUTLAR */}
        <input
          type="text"
          placeholder="İsim"
          value={isim}
          onChange={(e) => setIsim(e.target.value)}
        />

        <input
          type="number"
          placeholder="Katsayı"
          value={katsayi}
          onChange={(e) => setKatsayi(e.target.value)}
        />

        <button onClick={handleSave}>
          {selectedId ? "Güncelle" : "Kaydet"}
        </button>

        {/* TABLE */}
        <table className={styles.table}>
          <thead>
            <tr>
              <th>İsim</th>
              <th>Katsayı</th>
              <th>İşlem</th>
            </tr>
          </thead>
          <tbody>
            {porsiyonlar.map((item) => (
              <tr key={item.porsiyonTipId}>
                <td>{item.porsiyonAdi}</td>
                <td>{item.katsayi}</td>
                <td>
                  <button onClick={() => handleEdit(item.porsiyonTipId)}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(item)}>Sil</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button onClick={onClose}>Kapat</button>
      </div>
    </div>
  );
};

export default PorsiyonFiyatEkrani;
