import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./PorsiyonFiyatlari.module.css";

const PorsiyonFiyatlari = ({ show, onClose }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const API_BASE_URL = "http://50.114.185.199:8054/api";
  useEffect(() => {
    if (!show) return;

    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/Stoklar/getall`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const result = await res.json();
        console.log("result", result);
        setData(result || []);
      } catch (err) {
        console.error("Stoklar çekilemedi:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [show]);

  const handlePorsiyonFiyat = async (item) => {
    navigate(`/stok/${item.stokId}`);    
  };

  if (!show) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2>Porsiyon Fiyatları</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            ✕
          </button>
        </div>

        <div className={styles.content}>
          {loading ? (
            <div className={styles.loading}>Yükleniyor...</div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Stok Kodu</th>
                    <th>Stok Adı</th>
                    <th>Min Seviye</th>
                    <th>Max Seviye</th>
                    <th>Stok Grup Id</th>
                    <th>Açıklama</th>
                    <th>Kdv</th>
                    <th>Satış Aktiflik</th>
                    <th>Ekleme Tarihi</th>
                    <th>Kaydeden</th>
                    <th>Değiştiren</th>
                    <th>İşlem</th>
                  </tr>
                </thead>

                <tbody>
                  {data.map((item) => (
                    <tr key={item.stokId}>
                      <td>{item.stokKodu}</td>
                      <td>{item.stokAdi}</td>
                      <td>{item.minSeviye}</td>
                      <td>{item.maxSeviye}</td>
                      <td>{item.stokGrupId}</td>
                      <td>{item.aciklama}</td>
                      <td>{item.kdv}</td>
                      <td>{item.satisAktiflik ? "Aktif" : "Pasif"}</td>
                      <td>{item.eklemeTarihi}</td>
                      <td>{item.kayitEdenKullaniciId}</td>
                      <td>{item.degistirenKullaniciId}</td>
                      <td>
                        <button
                          className={styles.editBtn}
                          onClick={() => {
                            handlePorsiyonFiyat(item);
                          }}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PorsiyonFiyatlari;
