import React, { useEffect, useState } from "react";
import styles from "./SiparisListesi.module.css";
import PaymentPopup from "../Payment/Payment";

const SiparisListesi = () => {
  const [siparisler, setSiparisler] = useState([]);
  const [loading, setLoading] = useState(true);

  const [paymentPopup, setPaymentPopup] = useState(false);
  const [masaId, setMasaId] = useState(null);
  const [baslikId, setBaslikId] = useState(null);

  const API_URL = "http://50.114.185.199:8054/api";
  
  useEffect(() => {
    fetch(`${API_URL}/SiparisBasliklari/getsiparislist`)
      .then((res) => res.json())
      .then((data) => {
        setSiparisler(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Hata:", err);
        setLoading(false);
      });
  }, []);

  const durumGuncelle = (baslikId, durumId) => {
    fetch(
      `${API_URL}/SiparisBasliklari/setsiparisdurum?baslikId=${baslikId}&siparisDurumId=${durumId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Bearer: localStorage.getItem("token"),
        },
      },
    )
      .then((res) => {
        if (res.ok) {
          alert(`Sipariş ${baslikId} durumu güncellendi!`);
          // fetchSiparisler();
        } else {
          alert("Güncelleme sırasında bir hata oluştu.");
        }
      })
      .catch((err) => console.error("Hata:", err));
  };

  const openPaymentPopup = async (baslikId, masaId) => {
    setBaslikId(baslikId);
    setMasaId(masaId);
    setPaymentPopup(true);
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Siparişler yükleniyor...</p>
      </div>
    );
  }

  return (
    <>
      <div className={styles.container}>
        <div className={styles.headerArea}>
          <h2>Sipariş Listesi</h2>
          <span className={styles.orderCount}>{siparisler.length} Aktif Sipariş</span>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Sipariş ID</th>
                <th>Masa</th>
                <th>Salon</th>
                <th>Toplam Fiyat</th>
                <th>İskonto</th>
                <th>İşlemler</th>
              </tr>
            </thead>
            <tbody>
              {siparisler.map((item) => (
                <tr key={item.siparisBaslikId}>
                  <td data-label="Sipariş ID">
                    <span className={styles.idBadge}>#{item.siparisBaslikId}</span>
                  </td>
                  <td data-label="Masa">
                    <strong className={styles.tableName}>{item.masaAdi}</strong>
                  </td>
                  <td data-label="Salon">
                    <span className={styles.salonBadge}>{item.salonAdi}</span>
                  </td>
                  <td data-label="Toplam Fiyat" className={styles.priceText}>
                    {item.toplamFiyat} ₺
                  </td>
                  <td data-label="İskonto" className={styles.discountText}>
                    {item.genelIskonto > 0 ? `${item.genelIskonto} ₺` : "-"}
                  </td>
                  <td data-label="İşlemler" className={styles.actions}>
                    <button
                      className={styles.btnHazirlaniyor}
                      onClick={() => durumGuncelle(item.siparisBaslikId, 1)}
                    >
                      Hazırlanıyor
                    </button>
                    <button
                      className={styles.btnHazir}
                      onClick={() => durumGuncelle(item.siparisBaslikId, 2)}
                    >
                      Hazır
                    </button>
                    <button
                      className={styles.btnKapatildi}
                      onClick={() => durumGuncelle(item.siparisBaslikId, 3)}
                    >
                      Kapatıldı
                    </button>
                    <button
                      className={styles.btnHesap}
                      onClick={() => openPaymentPopup(item.siparisBaslikId, 1)}
                    >
                      Hesap Ödeme
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {paymentPopup && (
          <PaymentPopup
            MasaId={masaId}
            BaslikId={baslikId}
            onClose={() => setPaymentPopup(false)}
          />
        )}
      </div>
    </>
  );
};

export default SiparisListesi;