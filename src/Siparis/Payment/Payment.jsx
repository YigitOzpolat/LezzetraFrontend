import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styles from "../Payment/Payment.module.css";
import Numpade from "./Numpade/Numpade";

const API_URL = "http://50.114.185.199:8054/api";

const PaymentPopup = ({ MasaId, BaslikId, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [siparisItems, setSiparisItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [siparisBaslik, setSiparisBaslik] = useState(null);
  const [odenmesiGerekenBakiye, setOdenmesiGerekenBakiye] = useState(0);
  const [dipToplam, setDipToplam] = useState(null);
const navigate = useNavigate();
  //Numpade Popup State
  const [open, setOpen] = useState(false);
  const [number, setNumber] = useState("");
  // ---------------- API ----------------

  const handleSiparisKapat = async () => {
   const res = await fetch(`${API_URL}/SiparisBasliklari/sipariskapat`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  },
  body: JSON.stringify({
    MasaID: MasaId,
    SalonID: 1,
    SiparisBaslikId: BaslikId,
  }),
});

    if (!res.ok) {
      throw new Error("Sipariş kapatılamadı");
    }

    const data = await res.json();
    console.log("Sipariş kapatıldı:", data);
  };

  const getSiparisItems = async () => {
    try {
      const response = await fetch(
        `${API_URL}/SiparisSatirlari/getdtolistbyid?masaId=${MasaId}`
      );
      const data = await response.json();
      
      setSiparisItems(data || []);
    } catch (error) {
      console.error("Sipariş kalemleri çekilemedi:", error);
    }

  };

  const handleParcaliOdemeNakit = async (nakitFiyat) => {
    try {
    const response = await fetch(`${API_URL}/SiparisBasliklari/parcaliodemenakit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({
        SiparisBaslikId: siparisBaslik?.siparisBaslikId,
        OdemeTipId: 1, // Burayi unutma
        CariId: null,
        Tutar: nakitFiyat,
        TarihSaat: new Date().toISOString(),
        KullaniciId: 1, // Buraya kullanici koymamiz lazim
      }),
    });

    if (!response.ok) {
      throw new Error("Ödeme başarısız");
    }

    const data = await response.json();
    

    alert("Ödeme alındı");
    setOpen(false); // numpad kapat
    
  } catch (error) {
    console.error("Parçalı ödeme hatası:", error);
    alert("Ödeme işlemi başarısız");
  }
  };

  const getSiparisBaslik = async () => {
    try {
      const response = await fetch(
        `${API_URL}/SiparisBasliklari/getsiparisbyid?siparisBaslikID=${BaslikId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      const data = await response.json();
      setSiparisBaslik(data);
    
    } catch (error) {
      console.error("Sipariş başlığı çekilemedi:", error);
    }
  };

  const handlePartialPayment = async () => {
    try { //asd
      const res = await fetch(
        `${API_URL}/Odemeler/getkalanodeme?masaId=${MasaId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!res.ok) throw new Error("Kalan ödeme alınamadı");

      const data = await res.json();
      console.log("Kalan ödeme:", data);
      setDipToplam(data); //burasi da degisecek yanlis bir bilgi
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- YENİ FONKSİYON ----------------

  const handleNewSiparisbaslik = async () => {
    console.log("Kaydet tıklandı. Seçilenler:", selectedItems);

    const payload = selectedItems.map((item) => ({
      SiparisSatirID: item.siparisSatirId,
      SiparisBaslikID: null,
      StokID: item.stokId,
      miktar: item.miktar,
      PorsiyonTipID: item.porsiyonTipId,
      PorsiyonEkBilgileri: item.porsiyonEkBilgileri,
      tarih: item.tarih, //guncel tarih yap
      MasaID: item.masaId,
      PersonelID: 1, // personel Id leeri mutlaka eklemeliyiz
    }));

    const response = await fetch(
      `${API_URL}/SiparisBasliklari/createnewrderWithpselectedpaymentitems`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();
     
    setSelectedItems([]);
    getSiparisItems(); //useEffecti kaldıralim
  };

  // ---------------- FETCH ----------------

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await getSiparisItems();
      await getSiparisBaslik();
      setLoading(false);
    };

    fetchData();
  }, [MasaId, BaslikId]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEsc);

    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  // ---------------- SEÇİM MANTIĞI (Miktar Bazlı) ----------------

  const moveToSelected = (item) => {
    const unitPrice = item.toplamFiyat / item.miktar;

    // Ana listede miktarı azalt
    setSiparisItems((prevItems) => {
      return prevItems
        .map((si) => {
          if (si.siparisSatirId === item.siparisSatirId) {
            return {
              ...si,
              miktar: si.miktar - 1,
              toplamFiyat: si.toplamFiyat - unitPrice,
            };
          }

          return si;
        })
        .filter((si) => si.miktar > 0); // Miktarı 0 olanları listeden çıkar
    });

    // Seçilenler listesine ekle (veya miktarı artır)
    setSelectedItems((prevSelected) => {
      const existingItem = prevSelected.find(
        (si) => si.siparisSatirId === item.siparisSatirId
      );

      if (existingItem) {
        return prevSelected.map((si) =>
          si.siparisSatirId === item.siparisSatirId
            ? {
                ...si,
                miktar: si.miktar + 1,
                toplamFiyat: si.toplamFiyat + unitPrice,
              }
            : si
        );
      } else {
        return [
          ...prevSelected,
          { ...item, miktar: 1, toplamFiyat: unitPrice },
        ];
      }
    });
  };

  const moveToMain = (item) => {
    const unitPrice = item.toplamFiyat / item.miktar;

    // Seçilenler listesinde miktarı azalt
    setSelectedItems((prevSelected) => {
      return prevSelected
        .map((si) => {
          if (si.siparisSatirId === item.siparisSatirId) {
            return {
              ...si,
              miktar: si.miktar - 1,
              toplamFiyat: si.toplamFiyat - unitPrice,
            };
          }

          return si;
        })
        .filter((si) => si.miktar > 0);
    });

    // Ana listeye geri ekle (veya miktarı artır)
    setSiparisItems((prevItems) => {
      const existingItem = prevItems.find(
        (si) => si.siparisSatirId === item.siparisSatirId
      );

      if (existingItem) {
        return prevItems.map((si) =>
          si.siparisSatirId === item.siparisSatirId
            ? {
                ...si,
                miktar: si.miktar + 1,
                toplamFiyat: si.toplamFiyat + unitPrice,
              }
            : si
        );
      } else {
        return [
          ...prevItems,
          { ...item, miktar: 1, toplamFiyat: unitPrice },
        ];
      }
    });
  };

  // ---------------- ÖDEME İŞLEMLERİ ----------------asd

  const addTamOdeme = async () => {
   console.log("Kaydet tıklandı. Seçilenler:", siparisItems);//burasi degismeli

    const payload = siparisItems.map((item) => ({
      SiparisSatirID: item.siparisSatirId,
      SiparisBaslikID: null,
      StokID: item.stokId,
      miktar: item.miktar,
      PorsiyonTipID: item.porsiyonTipId,
      PorsiyonEkBilgileri: item.porsiyonEkBilgileri,
      tarih: item.tarih, //guncel tarih yap
      MasaID: item.masaId,
      PersonelID: 1, // personel Id leeri mutlaka eklemeliyiz
    }));

    const response = await fetch(
      `${API_URL}/SiparisBasliklari/createnewrderWithpselectedpaymentitems`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();
     
    setSelectedItems([]);
    getSiparisItems(); //useEffecti kaldıralim
    navigate("/dashboard"); 
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      {/*ana siparişten satirlari cikartmamizzz lazımmmmmmmmmmmmmmmmmmmmmmmmm */}
      <div
        className={styles.popup}
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>Ödeme Detayı</h2>
            <p className={styles.subtitle}>
              {siparisBaslik?.masaAdi || "Yükleniyor..."}
            </p>
          </div>

          <button className={styles.closeBtn} onClick={onClose}>
            &times;
          </button>
        </div>

        {/* BODY */}
        <div className={styles.body}>
          {loading ? (
            <div className={styles.loader}>Yükleniyor...</div>
          ) : (
            <div className={styles.mainContent}>
              {/* SOL TARAF: TABLO */}
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Stok Adı</th>
                      <th>Porsiyon</th>
                      <th>Miktar</th>
                      <th>Fiyat</th>
                    </tr>
                  </thead>

                  <tbody>
                    {siparisItems.length > 0 ? (
                      siparisItems.map((item, index) => (
                        <tr
                          key={item.siparisSatirId || index}
                          onClick={() => moveToSelected(item)}
                          style={{ cursor: "pointer" }}
                        >
                          <td>{item.stokAdi}</td>
                          <td>{item.porsiyonEkBilgileri}</td>
                          <td>{item.miktar}</td>

                          <td>
                            {item.toplamFiyat?.toLocaleString("tr-TR", {
                              minimumFractionDigits: 2,
                            })}{" "}
                            ₺
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className={styles.empty}>
                          Sipariş bulunamadı
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* SAĞ TARAF: BUTONLAR VE KÜÇÜK TABLO */}
              <div className={styles.rightSection}>
                <div className={styles.buttonGrid}>
                  <button
                    onClick={handlePartialPayment}
                    className={styles.gridBtn}
                  >
                    Parçalı Ürün
                  </button>

                  <button
                    onClick={handlePartialPayment}
                    className={styles.gridBtn}
                  >
                    Parçalı Tutar
                  </button>

                  <button onClick={()=>setOpen(true)} 
                  className={styles.gridBtn}>Parçalı Nakit</button>

                  <button className={styles.gridBtn}>Yemek Çeki</button>
                </div>

                {/* SEÇİLEN ÜRÜNLER TABLOSU */}
                <div className={styles.selectedTableWrapper}>
                  <h4 className={styles.smallTitle}>
                    Seçilen Ürünler
                  </h4>

                  <div className={styles.smallTableScroll}>
                    <table className={styles.smallTable}>
                      <thead>
                        <tr>
                          <th>Ürün</th>
                          <th>Miktar</th>
                          <th>Fiyat</th>
                        </tr>
                      </thead>

                      <tbody>
                        {selectedItems.map((item, index) => (
                          <tr
                            key={`selected-${item.siparisSatirId || index}`}
                            onClick={() => moveToMain(item)}
                            style={{ cursor: "pointer" }}
                          >
                            <td>{item.stokAdi}</td>
                            <td>{item.miktar}</td>
                            <td>
                              {item.toplamFiyat?.toFixed(2)} ₺
                            </td>
                          </tr>
                        ))}

                        {selectedItems.length === 0 && (
                          <tr>
                            <td
                              colSpan="3"
                              style={{
                                textAlign: "center",
                                fontSize: "12px",
                                padding: "10px",
                              }}
                            >
                              Ürün seçilmedi
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* KAYDET BUTONU */}
                  <button
                    className={styles.saveSelectedBtn}
                    onClick={handleNewSiparisbaslik}
                    disabled={selectedItems.length === 0}
                  >
                    KAYDET
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className={styles.footer}>
          {siparisBaslik && (
            <div className={styles.summary}>
              <p>
                Salon: <strong>{siparisBaslik.salonAdi}</strong>
              </p>

              <p>
                İskonto:{" "}
                <strong>
                  {siparisBaslik.genelIskonto?.toLocaleString(
                    "tr-TR",
                    {
                      minimumFractionDigits: 2,
                    }
                  )}{" "}
                  ₺
                </strong>
              </p>

              <p className={styles.totalAmount}>
                Genel Toplam:
                <strong>
                  {" "}
                  {siparisBaslik.toplamFiyat?.toLocaleString(
                    "tr-TR",
                    {
                      minimumFractionDigits: 2,
                    }
                  )}{" "}
                  ₺
                </strong>
              </p>

              
                <p className={styles.remainingAmount}>
                  Ödenmesi Gerken Bakiye:
                  
                  <strong> {odenmesiGerekenBakiye} ₺</strong>
                </p>
             
            </div>
          )}
        </div>

        <div className={styles.actionArea}>
          <button
            className={styles.fullPaymentBtn}
            onClick={addTamOdeme}
            disabled={loading || !siparisBaslik}
          >
            {loading
              ? "İşleniyor..."
              : "TAM ÖDEME (MASAYI KAPAT)"}
          </button>

           <button
            className={styles.fullPaymentBtn}
            style={{ marginTop: "8px" }}
            onClick={handleSiparisKapat}
            disabled={loading || !siparisBaslik}
          >
            {loading
              ? "İşleniyor..."
              : "HESABI KAPAT"}
          </button>
        </div>
      </div>
        <Numpade
        isOpen={open}
        onCloseNumpade={() => setOpen(false)}
        onSubmit={(val) => handleParcaliOdemeNakit(val)}
      />
    </div>
  );
};

export default PaymentPopup;