import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import StokFiyat from "./StokFiyat/StokFiyat"; //gerek olmayabilir
import PorsiyonFiyatIslemi from "./PorsiyonFiyatIslemleri/PorsiyonFiyatIslemi";
import StokKartiRecete from "./StokKartiRecete/StokKartiRecete";
import styles from "./StokYonetim.module.css";

const StokYonetim = () => {
  const { stokId } = useParams();
  const [stokGruplari, setStokGruplari] = useState([]);
  
  const [addedStokId, setAddedStokId] = useState();
  const [stokFiyatDto, setStokFiyatDto] = useState([]);

  const [stokReceteShow, setStokReceteShow] = useState(false);
  const [porsiyonFiyatShow, setPorsiyonFiyatShow] = useState(false);

  const API_URL = "http://50.114.185.199:8054/api";

  const [stokBilgileri, setStokBilgileri] = useState({
    stokKodu: "",
    eklemeTarihi: "",
    stokGrupId: "",
    stokTipi: "",
    stokAdi: "",
    aciklama: "",
    birimi: "Adet",
    kdvOrani: "",
    agirlik: "",
    minSeviye: "",
    maxSeviye: "",
    satisaKapali: false,
    kayitEdenKullaniciId: "",
  });

  const [resim, setResim] = useState(null);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setStokBilgileri((prevState) => ({
      ...prevState,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const getFiyatDtoList = async () => {
    console.log("getFiyatDtoList fonksiyonu tetiklendi");
    try {
      const response = await fetch(`${API_URL}/StokFiyatlari/getfiyatdtolistbystokid?stokId=${addedStokId}`);

      const result = await response.json();
      console.log("Veri çekildi:", result);
       
      setStokFiyatDto(result);
    } catch (error) {
      console.error("Hata:", error);
    }
  };

   
  useEffect(() => {
    const fetchStokGruplari = async () => {
      try {
        const res = await fetch(`${API_URL}/StokGruplari/getall`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (!res.ok) {
          throw new Error("Masalar yüklenemedi.");
        }
        const data = await res.json();
        const filtrelenmisData = data.filter((item) => item.ustGroupId !== -1);
        setStokGruplari(filtrelenmisData);
        console.log(filtrelenmisData);
      } catch (error) {
        console.error("Masa yüklenirken hata oluştu:", error);
      }
    };
    fetchStokGruplari();
  }, []);
  useEffect(() => {
    if (stokId) {
      getFiyatDtoListByStokId();
    }
  }, []);

  const getFiyatDtoListByStokId = async () => {
    try {
      const response = await fetch(
        `${API_URL}/StokFiyatlari/getfiyatdtolistbystokid?stokId=${stokId}`,
      );

      const result = await response.json();
      console.log("Veri çekildii:", result);
      setStokFiyatDto(result);
    } catch (error) {
      console.error("Hata:", error);
    }
  };

  const handleResimYukleme = (e) => {
    const yuklenenDosya = e.target.files[0];
    if (yuklenenDosya) {
      setResim(yuklenenDosya);
      console.log("Yüklenen Resim:", yuklenenDosya.name);
    }
  };
  //burada 2 tane fonksiyon oluştur
  const handleKaydet = async () => {
    console.log("Kaydedilecek Stok Bilgileri:", stokBilgileri);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`${API_URL}/Stoklar/addStok`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          stokKodu: stokBilgileri.stokKodu,
          minSeviye: 100,
          maxSeviye: 300,
          stokGrupId: stokBilgileri.stokGrupId,
          aciklama: "aciklama1", //stokBilgileri.aciklama,
          satisAktiflik: true, //stokBilgileri.satisAktiflik,
          eklemeTarihi: "2025-09-12T12:12:34.000Z", //stokBilgileri.eklemeTarihi,
          kayitEdenKullaniciId: 1, //1,
          kayitEdilenTarih: "2025-09-12T12:12:34.000Z", //stokBilgileri.eklemeTarihi,
          degistirenKullaniciId: 1, //1,
          stokAdi: stokBilgileri.stokAdi,
          kdv: 18, //stokBilgileri.kdvOrani,
          degistirilenTarihSaat: "2025-09-12T12:12:34.000Z", //stokBilgileri.eklemeTarihi
        }),
      });

      if (!res.ok) {
        throw new Error("stok ekleme islemi basarisiz oldu");
      }
      const addedStokId = await res.text();
      setAddedStokId(addedStokId);
      setPorsiyonFiyatShow(true);
      await addStokFiyat(addedStokId);
      await getFiyatDtoList();
      alert("Stok başarıyla eklendi!");
    } catch (err) {
      console.log(err);
    }
  };

  const addStokFiyat = async (stokID) => {
    try {
      const response = await fetch(
        `${API_URL}/StokFiyatlari/addbystokid?stokId=${stokID}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        },
      );

      const data = await response.json();
      console.log("Stok Fiyatları eklendi:", data);
    } catch (error) {
      console.error("Hata:", error);
    }
  };
  return (
    <>
      <div className={styles.container}>
        {/* Üst Butonlar */}
        <div className={styles.topButtons}>
          
          <button className={styles.blueBtn}>Ürün Ağacı Göster</button>
          
          <button className={styles.blueBtn} onClick={handleKaydet}>
            Kaydet
          </button>
        </div>

        {/* Form Alanları ve Resim Yükleme Bölümü */}
        <div className={styles.formAndImageContainer}>
          <div className={styles.formContainer}>
            <h3>Stok Bilgileri</h3>
            <div className={styles.formGrid}>
              <label>
                Stok Kodu:
                <input
                  type="text"
                  name="stokKodu"
                  value={stokBilgileri.stokKodu}
                  onChange={handleInputChange}
                />
              </label>
              <label>
                Ekleme Tarihi:
                <input
                  type="date"
                  name="eklemeTarihi"
                  value={stokBilgileri.eklemeTarihi}
                  onChange={handleInputChange}
                />
              </label>

              <label>
                Stok Grubu:
                <select
                  name="stokGrupId"
                  value={stokBilgileri.stokGrupId}
                  onChange={handleInputChange}
                >
                  <option value="">Seçiniz asd</option>
                  {stokGruplari.map((stokGrup) => (
                    <option
                      key={stokGrup.stokGrupId}
                      value={stokGrup.stokGrupId}
                    >
                      {stokGrup.stokGrupAdi}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Stok Tipi:
                <select
                  name="stokTipi" //buradaki degeri id olarak
                  value={stokBilgileri.stokTipi}
                  onChange={handleInputChange}
                >
                  <option>Mamul</option>
                  <option>Yarı Mamul</option>
                  <option>Ham Madde</option>
                </select>
              </label>

              <label>
                Stok Adı:
                <input
                  type="text"
                  name="stokAdi"
                  value={stokBilgileri.stokAdi}
                  onChange={handleInputChange}
                />
              </label>
              <label>
                Açıklama:
                <input
                  type="text"
                  name="aciklama"
                  value={stokBilgileri.aciklama}
                  onChange={handleInputChange}
                />
              </label>
              <label>
                Birimi:
                <select
                  name="birimi"
                  value={stokBilgileri.birimi}
                  onChange={handleInputChange}
                >
                  <option>Adet</option>
                  <option>Kilogram</option>
                  <option>Litre</option>
                  <option>Metre</option>
                </select>
              </label>
              <label>
                KDV Oranı:
                <input
                  type="number"
                  name="kdvOrani"
                  value={stokBilgileri.kdvOrani}
                  onChange={handleInputChange}
                />
              </label>
              <label>
                Ağırlık:
                <input
                  type="text"
                  name="agirlik"
                  value={stokBilgileri.agirlik}
                  onChange={handleInputChange}
                />
              </label>
              <label className={styles.specialGridItem}>
                Min. Seviye - Max. Seviye:
                <div className={styles.dimensionInputs}>
                  <input
                    type="text"
                    placeholder="Minimum Seviye"
                    name="minSeviye"
                    value={stokBilgileri.minSeviye}
                    onChange={handleInputChange}
                  />
                  <input //derinlik
                    type="text"
                    placeholder="Maksimum Seviye"
                    name="maxSeviye"
                    value={stokBilgileri.maxSeviye}
                    onChange={handleInputChange}
                  />
                </div>
              </label>
              <label>
                Satışa Kapalı:
                <input
                  type="checkbox"
                  name="satisaKapali"
                  checked={stokBilgileri.satisaKapali}
                  onChange={handleInputChange}
                />
              </label>
              <label>
                Depo Çıkışı Zorunlu:
                <input
                  type="checkbox"
                  name="depoCikisiZorunlu"
                  checked={stokBilgileri.depoCikisiZorunlu}
                  onChange={handleInputChange}
                />
              </label>
            </div>
          </div>

          {/* Resim Yükleme Alanı */}
          <div className={styles.imageUploadContainer}>
            <h3>Stok Resmi</h3>
            <div className={styles.imagePlaceholder}>
              {resim ? (
                <img src={URL.createObjectURL(resim)} alt="Stok Resmi" />
              ) : (
                "Resim Yükle"
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleResimYukleme}
              className={styles.fileInput}
            />
          </div>
        </div>

        {/* Sekmeler ve Tablo burada... */}
        <div className={styles.tabs}>
          <button
            onClick={() => {
              setPorsiyonFiyatShow(true);
              setStokReceteShow(false);
            }}
          >
            Porsiyon Fiyat İşlemleri
          </button>

          <button>Stok Hareketleri</button>
          <button
            onClick={() => {
              setPorsiyonFiyatShow(false);
              setStokReceteShow(true);
            }}
          >
            Ürün Reçetesi
          </button>
          <button>Depo Lokasyon</button>
        </div>
      </div>

      {porsiyonFiyatShow && <PorsiyonFiyatIslemi stokFiyatDto={stokFiyatDto}  />}

      {stokReceteShow && <StokKartiRecete StokId={addedStokId} />}
    </>
  );
};

export default StokYonetim;
