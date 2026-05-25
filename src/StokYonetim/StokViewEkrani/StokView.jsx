import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./StokView.module.css";

// --- Dairesel Grafik Bileşeni ---
const CircularChart = ({ value, maxValue, color }) => {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const percentage = maxValue > 0 ? Math.min((value / maxValue) * 100, 100) : 0;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={styles.chartWrapper}>
      <svg width="60" height="60" className={styles.svgChart}>
        <circle
          cx="30"
          cy="30"
          r={radius}
          stroke="#edf2f7"
          strokeWidth="6"
          fill="none"
        />
        <circle
          cx="30"
          cy="30"
          r={radius}
          stroke={color}
          strokeWidth="6"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
        />
      </svg>
      <span className={styles.chartText} style={{ color: color }}>
        {value}
      </span>
    </div>
  );
};

const StokView = () => {
  const [stoklar, setStoklar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const apiAdresi = "http://50.114.185.199:8054/api/Stoklar/getall";

  // Veri çekme işlemi
  useEffect(() => {
    const fetchStoklar = async () => {
      try {
        const response = await fetch(apiAdresi, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`, // Bearer token
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP Hata! Durum: ${response.status}`);
        }

        const data = await response.json();
        setStoklar(data);
      } catch (err) {
        setError("Veriler yüklenirken bir hata oluştu.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStoklar();
  }, []);

  const handleEdit = (stokId) => {
    const stokToEdit = stoklar.find((stok) => stok.stokId === stokId);
    if (stokToEdit) {
      navigate(`/stok/${stokToEdit.stokId}`);
    }
  };

  const handleDelete = (stokId) => {
    setStoklar(stoklar.filter((stok) => stok.stokId !== stokId));
  };

  const handleDetailedView = (stokId) => {
    console.log(`Stok Detayları: ${stokId}`);
  };

  if (loading) {
    return (
      <div className={styles.stateContainer}>
        <div className={styles.loader}></div>
        <p>Veriler Yükleniyor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.stateContainer}>
        <p className={styles.errorText}>{error}</p>
      </div>
    );
  }

  const overallMaxValue = stoklar.length > 0
    ? Math.max(
        ...stoklar.map((s) => Math.max(Number(s.minSeviye) || 0, Number(s.maxSeviye) || 0))
      )
    : 100;

  return (
    <div className={styles.pageBackground}>
      <div className={styles.stokViewContainer}>
        <div className={styles.header}>
          <h2>Stok Listesi</h2>
          <span className={styles.badge}>Toplam: {stoklar.length} Kayıt</span>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.stokTable}>
            <thead>
              <tr>
                <th>Stok Adı</th>
                <th>Stok Kodu</th>
                <th>Açıklama</th>
                <th className={styles.centerAlign}>Min. Seviye</th>
                <th className={styles.centerAlign}>Max. Seviye</th>
                <th>KDV</th>
                <th className={styles.centerAlign}>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {stoklar.map((stok) => (
                <tr key={stok.stokId}>
                  <td data-label="Stok Adı" className={styles.boldText}>{stok.stokAdi}</td>
                  <td data-label="Stok Kodu" className={styles.monoText}>{stok.stokKodu}</td>
                  <td data-label="Açıklama" className={styles.descText}>{stok.aciklama}</td>
                  <td data-label="Min. Seviye" className={styles.centerAlign}>
                    <CircularChart
                      value={stok.minSeviye}
                      maxValue={overallMaxValue}
                      color="#f59e0b"
                    />
                  </td>
                  <td data-label="Max. Seviye" className={styles.centerAlign}>
                    <CircularChart
                      value={stok.maxSeviye}
                      maxValue={overallMaxValue}
                      color="#10b981"
                    />
                  </td>
                  <td data-label="KDV">
                    <span className={styles.kdvBadge}>%{stok.kdv}</span>
                  </td>
                  <td data-label="İşlemler" className={styles.actionsCell}>
                    <button
                      className={`${styles.btn} ${styles.btnEdit}`}
                      onClick={() => handleEdit(stok.stokId)}
                    >
                      Düzenle
                    </button>
                    <button
                      className={`${styles.btn} ${styles.btnDetailed}`}
                      onClick={() => handleDetailedView(stok.stokId)}
                    >
                      Detay
                    </button>
                    <button
                      className={`${styles.btn} ${styles.btnDelete}`}
                      onClick={() => handleDelete(stok.stokId)}
                    >
                      Sil
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StokView;