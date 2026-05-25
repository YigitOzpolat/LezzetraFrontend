import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styles from "./StokYonetim.module.css";
import SuccessPopup from "../Popup/SuccessPopup";

const StokYonetim = () => {
  const { stokId } = useParams();
  const navigate = useNavigate();
//burayi iptal etmemiz lazim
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
  const [loading, setLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  // Sayfa açıldığında stok verisini çek
  useEffect(() => {
    getDetailedStok();
  }, [stokId]);

  const getDetailedStok = async () => {
    try {
      const res = await fetch(
        `http://5.178.111.190:8023/api/Stoklar/getbyid?stokID=${stokId}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Veri çekme başarısız!");
      }

      const data = await res.json();
      console.log(data);
      setStokBilgileri(data);
    } catch (err) {
      console.log(err.message);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setStokBilgileri((prevState) => ({
      ...prevState,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleResimYukleme = (e) => {
    const yuklenenDosya = e.target.files[0];
    if (yuklenenDosya) {
      setResim(yuklenenDosya);
      console.log("Yüklenen Resim:", yuklenenDosya.name);
    }
  };

  const handleKaydet = async () => {
    try {
      const response = await fetch(
        "http://5.178.111.190:8023/api/Stoklar/update",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify(stokBilgileri),
        }
      );

      if (!response.ok) throw new Error("Güncelleme başarısız!");
      setShowPopup(true);
    } catch (err) {
      console.error(err);
    }
  };
  if (loading) return <div className={styles.loading}>Yükleniyor...</div>;

  return (
    <>
      <div className={styles.container}>
        <h2>Stok Düzenle</h2>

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
                  name="stokGrubu" //buradaki degeri id olarak
                  value={stokBilgileri.stokGrubu}
                  onChange={handleInputChange}
                >
                  <option>Helis Dişli Pompa</option>
                  <option>Motor</option>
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
                  <option>Metre</option>
                </select>
              </label>
              <label>
                KDV Oranı:
                <input
                  type="text"
                  name="kdvOrani"
                  value={stokBilgileri.kdv}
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
                  <input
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

        <button className={styles.saveBtn} onClick={handleKaydet}>
          Kaydet
        </button>
      </div>
       {showPopup && (
        <SuccessPopup
          message="İşlem Başarılı!"
          onClose={() => setShowPopup(false)}
        />
      )}
    </>
  );
};

export default StokYonetim;
