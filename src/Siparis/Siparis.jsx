import React, { useState, useEffect } from "react";
import styles from "./Siparis.module.css";
import { useLocation,useNavigate } from "react-router-dom";
import PorsiyonView from "./SiparisPorsiyonView/SiparisPorsiyonView";

const Siparis = () => {
  const [anaGruplar, setAnaGruplar] = useState([]); // Ana gruplar listesi
  const [seciliAnaGrup, setSeciliAnaGrup] = useState(null); // Seçili ana grup id
  const [altGruplar, setAltGruplar] = useState([]); // Alt grup listesi
  const [seciliAltGrup, setSeciliAltGrup] = useState(null); // Seçili alt grup id
  const [urunler, setUrunler] = useState([]); // Alt gruptan gelen ürünler

  const [sepetUrunleri, setSepetUrunleri] = useState([]);
  const [porsiyonSecilecekUrun, setPorsiyonSecilecekUrun] = useState(null);
  const [masaDetail, setMasaDetail] = useState(null);
  const [urunNotu, setUrunNotu] = useState("");
  const [toplamUrunlerinFiyati, setToplamUrunlerinFiyati] = useState(0);

  const [productToBeAdded, setProductToBeAdded] = useState([]); //Burasi dizi mi olmali

  const [porsiyonFiyatDto, setPorsiyonFiyatDto] = useState([]);
  const [aktifUrunId, setAktifUrunId] = useState(null);

  const location = useLocation();
  const selectedMasaDetail = location.state?.masaData;

  const navigate = useNavigate();

  const API_URL = "http://50.114.185.199:8054/api";

  // Sayfa açıldığında masa bilgisi + ana gruplar
  useEffect(() => {
    if (selectedMasaDetail)
      console.log("selected masa detail:", selectedMasaDetail);
    setMasaDetail(selectedMasaDetail);
    fetchAnaGruplar();
  }, []);

  useEffect(() => {
    getSepetUrunleri();
  }, []);

  // Ana gruplar
  const fetchAnaGruplar = async () => {
    setAktifUrunId(null);
    try {
      const res = await fetch(`${API_URL}/StokGruplari/getall`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!res.ok) throw new Error("Stok grupları alınamadı");

      const data = await res.json();
      const groups = data.filter((x) => !x.ustGroupId || x.ustGroupId < 0);

      setAnaGruplar(groups);
      if (groups.length > 0) {
        setSeciliAnaGrup(groups[0].stokGrupId);
        fetchAltGruplar(groups[0].stokGrupId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Alt gruplar
  const fetchAltGruplar = async (anaGrupId) => {
    setAktifUrunId(null);
    try {
      const res = await fetch(`${API_URL}/StokGruplari/getall`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (!res.ok) throw new Error("Alt gruplar alınamadı");

      const data = await res.json();
      const groups = data.filter((x) => x.ustGroupId === anaGrupId);

      setAltGruplar(groups);
      setUrunler([]);
      setSeciliAltGrup(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Ürünler
  const fetchUrunler = async (altGrupId) => {
    setAktifUrunId(null);
    try {
      const res = await fetch(
        `${API_URL}/Stoklar/getListByGrupId?stokGrupId=${altGrupId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      if (!res.ok) throw new Error("Ürünler alınamadı");

      const data = await res.json();
      setUrunler(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Ürün tıklanınca porsiyon seçim ekranı açılır
  const handleUrunTiklama = async (urun) => {
    setAktifUrunId(urun.stokId); // urunu aktif yapmak icin

    const response = await fetch(
      `${API_URL}/StokFiyatlari/getfiyatdtolistbystokid?stokId=${urun.stokId}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      },
    );
    if (!response.ok) {
      throw new Error("fetchstoklar failed");
    }
    const stokFiyatData = await response.json();
    setPorsiyonFiyatDto(stokFiyatData);
  };
  
  const handlePorsiyonEkle = async (urun, porsiyon) => {
    const SiparisSatiriTemp = {
      StokId: porsiyon.stokId,
      MasaId: masaDetail.masaId,
      PersonelId: 1,
      PorsiyonTipId: porsiyon.porsiyonTipId,
      Tarih: new Date().toISOString(),
      Miktar: 1,
      PorsiyonEkBilgileri: "urun notu",
      Fiyat: 0,
    };

    try {
      const response = await fetch(`${API_URL}/SiparisSatirTemp/handleadding`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(SiparisSatiriTemp),
      });

      if (!response.ok) {
        console.log("siparis temp islemi basarisiz");
      }
      const result = await response.text();

      setAktifUrunId(null);
      setUrunNotu("");
      await getSepetUrunleri();
    } catch (error) {
      console.error(error);
    }

    setAktifUrunId(null);
    setUrunNotu("");
  };

  const handleUrunSil = async (urun) => {
    console.log("Silinecek ürün:", urun); //asd

    const silinecekSiparisSatirTemp = {
      SiparisSatirTempId: urun.siparisSatirTempId,
      StokId: urun.stokId,
      MasaId: urun.masaId,
      PersonelId: 1,
      PorsiyonTipId: urun.porsiyonTipId,
      tarih: urun.tarih,
      Miktar: urun.miktar,
      PorsiyonEkBilgileri: urun.porsiyonEkBilgileri,
    };

    const response = await fetch(`${API_URL}/SiparisSatirTemp/delete`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify(silinecekSiparisSatirTemp),
    });
    const data = await response.text();
    await getSepetUrunleri();
  };

  const getSepetUrunleri = async () => {
    const response = await fetch(
      `${API_URL}/SiparisSatirTemp/getdtolistbyid?masaId=${selectedMasaDetail.masaId}`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      },
    );
    const data = await response.json();
    console.log("data", data);
    let toplam = 0; //burayi sonra duzeltecegim
    data.map((satir) => {
      toplam += satir.toplamFiyat;
    });

    setToplamUrunlerinFiyati(toplam);
    setSepetUrunleri(data);
  };

  const handleAmount = async (urunId, amount) => {
    const response = await fetch(
      `${API_URL}/SiparisSatirTemp/handleamount?SiparisSatirTempId=${urunId}&newMiktar=${amount}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      },
    );
    const data = await response.text();
    console.log("Miktar güncelleme sonucu:", data);
    await getSepetUrunleri();
  };

  const siparisOnayla = async (sepetUrunleri) => {
    let masaId = sepetUrunleri[0].masaId;
    let salonId = 1;

    const SiparisDto = {
      MasaID: masaId,
      SalonID: salonId,
    };

    const response = await fetch(
      `${API_URL}/SiparisBasliklari/createOrderWithItems`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(SiparisDto),
      },
    );
    const data = await response.text();
    alert("basarili");
    navigate("/dashboard");
  };

  // Toplam ürün miktarını sepetUrunleri dizisindeki miktar alanlarını toplayarak hesaplıyoruz
  const toplamUrunMiktari = sepetUrunleri.reduce((acc, urun) => acc + (urun.miktar || 0), 0);

  return (
    <>
      {/* Masa bilgileri */}
      {masaDetail && (
        <div className={styles.masaBilgileriSatiri}>
          <div className={styles.bilgiKutusu}>
            <span className={styles.bilgiEtiketi}>Garson</span>
            <span className={styles.bilgiDegeri}>{"Hasan"}</span>
          </div>
          <div className={styles.bilgiKutusu}>
            <span className={styles.bilgiEtiketi}>Masa No</span>
            <span className={styles.bilgiDegeri}>{masaDetail.masaId}</span>
          </div>
          <div className={styles.bilgiKutusu}>
            <span className={styles.bilgiEtiketi}>Salon</span>
            <span className={styles.bilgiDegeri}>{masaDetail.salonId}</span>
          </div>
        </div>
      )}

      <div className={styles.container}>
        {/* Gruplar Bölümü */}
        <div className={styles.gruplarSolPanel}>
          {/* Ana grup butonları */}
          <div className={styles.anaGruplarWrapper}>
            {anaGruplar.map((kategori) => (
              <button
                key={kategori.stokGrupId}
                className={`${styles.kategoriButon} ${
                  seciliAnaGrup === kategori.stokGrupId ? styles.active : ""
                }`}
                onClick={() => {
                  setSeciliAnaGrup(kategori.stokGrupId);
                  fetchAltGruplar(kategori.stokGrupId);
                }}
              >
                {kategori.stokGrupAdi}
              </button>
            ))}
          </div>

          {/* Alt grup butonları */}
          {altGruplar.length > 0 && (
            <div className={styles.altGruplar}>
              {altGruplar.map((alt) => (
                <button
                  key={alt.stokGrupId}
                  className={`${styles.altKategoriButon} ${
                    seciliAltGrup === alt.stokGrupId ? styles.active : ""
                  }`}
                  onClick={() => fetchUrunler(alt.stokGrupId)}
                >
                  {alt.stokGrupAdi}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Ürün Listesi / Porsiyon seçimi */}
        <div className={styles.urunListesiContainer}>
          {porsiyonSecilecekUrun ? (
            <div className={styles.porsiyonSecimContainer}>
              <h2>{porsiyonSecilecekUrun.stokAdi}</h2>
              <h3>Porsiyon Seçin</h3>
              {porsiyonSecilecekUrun.porsiyonlar?.map((porsiyon) => (
                <div
                  key={porsiyon.ad}
                  className={styles.porsiyonCard}
                  onClick={() =>
                    handlePorsiyonEkle(porsiyonSecilecekUrun, porsiyon)
                  }
                >
                  <p>{porsiyon.ad}</p>
                  <p>{porsiyon.fiyat} TL</p>
                </div>
              ))}
              <div className={styles.notAlani}>
                <h3>Özel Not Ekle</h3>
                <textarea
                  placeholder="Örnek: Acısız olsun, az pişmiş..."
                  value={urunNotu}
                  onChange={(e) => setUrunNotu(e.target.value)}
                />
              </div>
              <button
                className={styles.geriButon}
                onClick={() => setPorsiyonSecilecekUrun(null)}
              >
                Geri Dön
              </button>
            </div>
          ) : (
            <>
              <h2>Ürün Listesi</h2>
              <div className={styles.urunListesi}>
                {urunler.length > 0 ? (
                  urunler.map((urun) => (
                    <div
                      key={urun.stokId}
                      className={styles.urunCard}
                      onClick={() => {
                        if (aktifUrunId !== urun.stokId) {
                          handleUrunTiklama(urun);
                        }
                      }}
                    >
                      {aktifUrunId === urun.stokId ? (
                        <PorsiyonView
                          porsiyonlar={porsiyonFiyatDto}
                          onSelect={(porsiyon) =>
                            handlePorsiyonEkle(urun, porsiyon)
                          }
                        />
                      ) : (
                        <>
                          <h3>{urun.stokAdi}</h3>
                          
                          <div className={styles.urunGorselKapsayici}>
                            <img
                              src="https://media.istockphoto.com/id/1408897449/photo/adana-kebab-served-in-a-wooden-cutting-board-isolated-on-wooden-background-side-view.jpg?s=612x612&w=0&k=20&c=ArsiX2gbGT0gg4xEoLG6gtxTqkPv9iMo861JfsR96rU="
                              alt="ürün görseli"
                              className={styles.porsiyonImage}
                            />
                          </div>
                        </>
                      )}
                    </div>
                  ))
                ) : (
                  <p className={styles.bosUrunUyarisi}>Lütfen bir alt grup seçin.</p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Sepet */}
        <div className={styles.sepetContainer}>
          <h2>Sipariş Sepeti</h2>
          <ul className={styles.sepetList}>
            {sepetUrunleri.length > 0 ? (
              sepetUrunleri.map((urun) => (
                /* siparisSatirTempId benzersiz olduğu için key olarak bunu kullanıyoruz */
                <li key={urun.siparisSatirTempId} className={styles.sepetItem}>
                  <div className={styles.sepetUrunBilgi}>
                    {/* 'stokAdi' ve 'porsiyonAdi' birlikte gösterilebilir */}
                    <span className={styles.urunAd}>
                      {urun.stokAdi} ({urun.porsiyonAdi})
                    </span>

                    {/* 'porsiyonEkBilgileri' urun notuna karşılık geliyor */}
                    {urun.porsiyonEkBilgileri && (
                      <span className={styles.urunNot}>
                        {urun.porsiyonEkBilgileri}
                      </span>
                    )}
                  </div>

                  <div className={styles.adetKontrol}>
                    {/* Fonksiyonlara 'siparisSatirTempId' gönderiyoruz */}
                    <button style={{ backgroundColor: '#f12626' }}
                      onClick={() => handleAmount(urun.siparisSatirTempId, -1)}
                    >
                      -
                    </button>
                    
                    <button style={{ backgroundColor: '#17b367' }}
                      onClick={() => handleAmount(urun.siparisSatirTempId, 1)}
                    >
                      +
                    </button>
                  </div>

                  {/* İstenen dikey hizalama alanı */}
                  <span className={styles.urunFiyat}>
                    <span className={styles.urunFiyatMiktar}>{urun.miktar} Adet</span>
                    <span className={styles.urunFiyatTutar}>{urun.toplamFiyat} TL</span>
                  </span>

                  <button
                    className={styles.silButon}
                    onClick={() => handleUrunSil(urun)}
                  >
                    X
                  </button>
                </li>
              ))
            ) : (
              <p className={styles.bosSepetUyarisi}>Sepetiniz boş.</p>
            )}
          </ul>
          
          {/* Toplam alanları */}
          <div className={styles.sepetOzetAlani}>
            <div className={styles.toplamMiktar}>
              <span>Toplam Ürün:</span>
              <strong>{toplamUrunMiktari} Adet</strong>
            </div>
            <div className={styles.toplamFiyat}>
              <span>Toplam Tutar:</span>
              <strong>{toplamUrunlerinFiyati} TL</strong>
            </div>
          </div>

          <div>
            <button
              onClick={async () => {
                await siparisOnayla(sepetUrunleri);
              }}
              className={styles.siparisVerButon}
            >
              Siparişi Onayla
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Siparis;