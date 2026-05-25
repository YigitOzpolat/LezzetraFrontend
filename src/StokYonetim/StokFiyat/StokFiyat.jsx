import React, { useEffect, useState } from "react";
import styles from "./StokFiyat.module.css";

const StokFiyat = ({ stokId }) => {
  const [stokPorsiyonFiyatlari, setStokPorsiyonFiyatlari] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  //sil
  const [count, setCount] = useState(1);

  const fetchStoklar = async () => {
    console.log('stok id :',stokId);
    console.log('stok id :',stokId);
    console.log('stok id :',stokId);
    console.log('stok id :',stokId);
    try {
      const response = await fetch(
        `http://5.178.111.190:8023/api/StokFiyati/getFiyatDtoByid?stokId=${stokId}`
      );

      if (!response.ok) {
        throw new Error("fetchstoklar failed");
      }

      const stokFiyatData = await response.json();

      setStokPorsiyonFiyatlari(stokFiyatData);
      console.log(stokFiyatData); //asd
    } catch (err) {
      setError(err.message);
      setStokPorsiyonFiyatlari([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
   
    setLoading(true);
    setError(null);
    fetchStoklar();
  }, [stokId]);

  // Tarih formatlama fonksiyonu
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("tr-TR");
  };

  const handleFiyatChange = (e, index) => {
    const newStoklar = [...stokPorsiyonFiyatlari];
    newStoklar[index].fiyat = e.target.value;
    setStokPorsiyonFiyatlari(newStoklar);
  };
  const handleTarihChange = (e, index) => {
    const newStoklar = [...stokPorsiyonFiyatlari];
    newStoklar[index].bitisTarih = e.target.value;
    setStokPorsiyonFiyatlari(stokPorsiyonFiyatlari);
    console.log(stokPorsiyonFiyatlari);
  };

  const updateStokPorsiyonFiyat = async (gonderilecekData) => {
    try {
      const response = await fetch(
        "http://5.178.111.190:8023/api/StokFiyati/update",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(gonderilecekData),
        }
      );

      if (!response.ok) {
        throw new Error(`API isteği başarısız oldu. Durum: ${response.status}`);
      }

      const result = await response.text();
      console.log("Güncelleme başarılı:", result);
      return result; // Başarılı sonucu döndür
    } catch (err) {
      console.error("Hata:", err);
      throw err;
    }
  };
  const handleFiyatKaydet = async () => {
    setLoading(true);
    setError(null);
    console.log(stokPorsiyonFiyatlari);
    const updatePromises = stokPorsiyonFiyatlari.map((stok) => {
      const gonderilecekData = {
        stokFiyatId: stok.stokFiyatId,
        stokId: stok.stokId, // Bu değer sabit mi, yoksa stok'tan mı geliyor?
        porsiyonTipId: stok.porsiyonTipId,
        subeId: 0,
        baslamaTarih: new Date().toISOString(),
        bitisTarih: stok.bitisTarih,
        fiyat: stok.fiyat,
      };

      // Her öğe için ayrı bir POST isteği oluştur ve Promise olarak döndür
      console.log("gonderilecek data:", gonderilecekData);
      return updateStokPorsiyonFiyat(gonderilecekData);
    });

    try {
      await Promise.all(updatePromises);

      alert("Fiyatlar başarıyla güncellendi!");
      setLoading(false);
      fetchStoklar();
    } catch (err) {
      setError(`Güncelleme sırasında bir hata oluştu: ${err.message}`);
    }
  };

  if (loading) {
    return <p className={styles.loadingMessage}>Yükleniyor...</p>;
  }

  if (error) {
    return <p className={styles.errorMessage}>Hata: {error}</p>;
  }

  return (
    <div className={styles.container}>
      <div className={`col-md-7 ${styles.tableContainer}`}>
        {stokPorsiyonFiyatlari.length > 0 ? (
          <>
            <table className={styles.stokTable}>
              <thead>
                <tr>
 
                  <th>Porsiyon Adı</th>
                  <th>Fiyat</th>
                  <th>Başlama Tarihi</th>
                  <th>Bitiş Tarihi</th>
                </tr>
              </thead>
              <tbody>
                {stokPorsiyonFiyatlari.map((stok, index) => (
                  <tr key={index}>

                    <td>{stok.porsiyonAdi}</td>
                    <td>
                      <input
                        type="text"
                         value={stok.fiyat !== null ? stok.fiyat : 'giriniz'}
                        onChange={(e) => handleFiyatChange(e, index)}
                        className={styles.fiyatInput}
                      />
                    </td>
                    <td>{new Date().toLocaleDateString('tr-TR')}</td>
                    <td>
                      <input
                        type="date"
                        value={stok.duzenlenebilirTarih}
                        onChange={(e) => handleTarihChange(e, index)}
                        className={styles.tarihInput}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={styles.buttonContainer}>
              <button onClick={handleFiyatKaydet} className={styles.saveButton}>
                Fiyat Kaydet/Guncelle
              </button>
            </div>
          </>
        ) : (
          <p className={styles.infoMessage}>Bu ID için veri bulunamadı.</p>
        )}
      </div>
    </div>
  );
};

export default StokFiyat;
