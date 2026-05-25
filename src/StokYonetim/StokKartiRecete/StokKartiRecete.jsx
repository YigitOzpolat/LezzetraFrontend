import React, { useEffect, useState } from "react";
import styles from "./StokKartiRecete.module.css";

const StokKartiRecete = ({ StokId }) => {
  const API_URL = "http://50.114.185.199:8054/api"; 

  const [stoklar, setStoklar] = useState([]); // API'den gelen tüm stok havuzu
  const [aramaTerimi, setAramaTerimi] = useState(""); // Stok listesinde arama yapmak için
  const [receteKalemleri, setReceteKalemleri] = useState([]); // Alttaki reçete tablosuna eklenenler
  const [loading, setLoading] = useState(false);
 
  
  useEffect(() => {

    const fetchData = async () => {
      try {
        
        const stokResponse = await fetch(`${API_URL}/Stoklar/getall`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        
        let stokList = [];
        if (stokResponse.ok) {
          const data = await stokResponse.json();
          console.log("Stoklar API'den gelen veri:", data);
          stokList = Array.isArray(data) ? data : [];
          setStoklar(stokList);
        }

        if (StokId) {
          const receteResponse = await fetch(`${API_URL}/StokKartiRecete/getstokrecetelistbystokid?stokId=${StokId}`, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          });

          if (receteResponse.ok) {
            const receteData = await receteResponse.json();
            
            const mappedRecete = receteData.map((r) => {
              const matchedStok = stokList.find(s => s.stokId === r.StokID);
              return {
                StokkartiReceteID: r.StokkartiReceteID,
                UstStokID: r.UstStokID,
                stokId: r.StokID,
                miktar: r.Miktar,
                birimId: r.BirimID,
                stokKodu: matchedStok ? matchedStok.stokKodu : "Bilinmiyor",
                stokAdi: matchedStok ? matchedStok.stokAdi : "Bilinmiyor",
              };
            });
            
            setReceteKalemleri(mappedRecete);
          }
        }
      } catch (error) {
        console.error("Veriler yüklenirken hata oluştu:", error);
      }
    };

    fetchData();
  }, [StokId]);

  
  const handleStokEkle = (stok) => {
    const zatenEkli = receteKalemleri.some((item) => item.stokId === stok.stokId);
    
    if (zatenEkli) {
      alert("Bu ürün zaten reçeteye eklenmiş!");
      return;
    }

    const yeniKalem = {
      StokkartiReceteID: 0, // Yeni eklendiği için ID'si yok
      UstStokID: StokId,
      stokId: stok.stokId,
      stokAdi: stok.stokAdi || "İsimsiz Ürün",
      stokKodu: stok.stokKodu || "",
      miktar: 1,
      birimId: 1 // Default birim (Gerekirse stok havuzundan alabilirsiniz)
    };

    setReceteKalemleri([...receteKalemleri, yeniKalem]);
  };

  // 3. Sağ tablonun miktar inputu değiştiğinde tetiklenir
  const handleMiktarChange = (stokId, yeniMiktar) => {
    setReceteKalemleri(
      receteKalemleri.map((item) =>
        item.stokId === stokId ? { ...item, miktar: yeniMiktar } : item
      )
    );
  };

  // 4. Reçete tablosundan satır silme
  const handleSatirSil = (stokId) => {
    setReceteKalemleri(receteKalemleri.filter((item) => item.stokId !== stokId));
  };

  // 5. Düzenle butonu (Şablon)
  const handleSatirDuzenle = (item) => {
    console.log("Düzenlenecek kalem:", item);
  };

  // 6. Kaydet Butonu (API Post - İstenilen Dizi Formatında)
  const handleKaydet = async () => {
    if (receteKalemleri.length === 0) {
      alert("Reçeteye en az bir ürün eklemelisiniz.");
      return;
    }

    setLoading(true);

    // API'nin beklediği Array formatı
    const postData = receteKalemleri.map((item) => ({
      StokkartiReceteID: item.StokkartiReceteID || 0,
      UstStokID: StokId,
      StokID: item.stokId,
      Miktar: parseFloat(item.miktar),
      BirimID: item.birimId || 1
    }));

    try {
      const response = await fetch(`${API_URL}/StokKartiRecete/addstokrecetelist`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(postData),
      });

      if (response.ok) {
        alert("Reçete başarıyla kaydedildi!");
        // İsterseniz kayıt sonrası listeyi tekrar güncelleyebilirsiniz
      } else {
        alert("Kaydedilirken bir hata oluştu.");
      }
    } catch (error) {
      console.error("Post hatası:", error);
      alert("Sunucuya bağlanılamadı.");
    } finally {
      setLoading(false);
    }
  };

  // Kullanıcının yazdığı kelimeye göre stok havuzunu filtreleme
  const filtrelenirStoklar = stoklar.filter((stok) => {
    const aranan = aramaTerimi.toLowerCase();
    const adi = (stok.stokAdi || "").toLowerCase();
    const kodu = (stok.stokKodu || "").toLowerCase();
    return adi.includes(aranan) || kodu.includes(aranan);
  });

  return (
    <div className={styles.container}>
      
      {/* Tabloları yan yana tutan ana sarmalayıcı */}
      <div className={styles.tablesContainer}>
        
        {/* --- SOL TARAF: TÜM STOKLAR LİSTESİ --- */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h3>Tüm Stoklar Listesi</h3>
            <input
              type="text"
              placeholder="Ara..."
              className={styles.searchInput}
              value={aramaTerimi}
              onChange={(e) => setAramaTerimi(e.target.value)}
            />
          </div>
          
          <div className={styles.tableWrapper}>
            <table className={styles.receteTable}>
              <thead>
                <tr>
                  <th>Stok Kodu</th>
                  <th>Stok Adı</th>
                  <th style={{ width: "90px" }} className={styles.textCenter}>İşlem</th>
                </tr>
              </thead>
              <tbody>
                {filtrelenirStoklar.length === 0 ? (
                  <tr>
                    <td colSpan="3" className={styles.noData}>Stok bulunamadı.</td>
                  </tr>
                ) : (
                  filtrelenirStoklar.map((stok) => (
                    <tr key={stok.stokId} className={styles.clickableRow}>
                      <td>{stok.stokKodu}</td>
                      <td>{stok.stokAdi}</td>
                      <td className={styles.textCenter}>
                        <button
                          type="button"
                          className={styles.btnEkle}
                          onClick={() => handleStokEkle(stok)}
                        >
                          Ekle +
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* --- SAĞ TARAF: REÇETE KALEMLERİ TABLOSU --- */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h3>Oluşturulan Reçete Kalemleri</h3>
          </div>
          
          <div className={styles.tableWrapper}>
            <table className={styles.receteTable}>
              <thead>
                <tr>
                  <th>Ürün Kodu</th>
                  <th>Ürün Adı</th>
                  <th style={{ width: "100px" }}>Miktar</th>
                  <th style={{ width: "140px" }} className={styles.textCenter}>İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {receteKalemleri.length === 0 ? (
                  <tr>
                    <td colSpan="4" className={styles.noData}>
                      Henüz reçete kalemi eklenmedi. Soldan ürün seçebilirsiniz.
                    </td>
                  </tr>
                ) : (
                  receteKalemleri.map((item) => (
                    <tr key={item.stokId}>
                      <td>{item.stokKodu}</td>
                      <td>{item.stokAdi}</td>
                      <td>
                        <input
                          type="number"
                          className={styles.miktarInput}
                          value={item.miktar}
                          min="0.01"
                          step="any"
                          onChange={(e) => handleMiktarChange(item.stokId, e.target.value)}
                        />
                      </td>
                      <td className={styles.textCenter}>
                        <button
                          type="button"
                          className={styles.btnDuzenle}
                          onClick={() => handleSatirDuzenle(item)}
                        >
                          Düzenle
                        </button>
                        <button
                          type="button"
                          className={styles.btnSil}
                          onClick={() => handleSatirSil(item.stokId)}
                        >
                          Sil
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* --- EN ALT KISIM: KAYDETME ALANI --- */}
      <div className={styles.footerActions}>
        <button
          type="button"
          className={styles.btnKaydet}
          onClick={handleKaydet}
          disabled={loading}
        >
          {loading ? "Kaydediliyor..." : "Reçeteyi Kaydet"}
        </button>
      </div>
    </div>
  );
};

export default StokKartiRecete;