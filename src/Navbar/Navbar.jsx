import React, { useState, useRef, useEffect, useContext } from "react";
import styles from "./Navbar.module.css";
import { AuthContext } from "../context/AuthContext";
import StokGrupPopup from "../StokYonetim/StokGrupPopup/StokGrupPopup";
import StokViewPopup from "../StokYonetim/StokViewEkrani/StokView";
import { Link } from "react-router-dom";
import PorsiyonTanimlama from "../Popup/PorsiyonTanimlama/PorsiyonTanimlama";
import StokPorsiyonFiyatPopup from "../Popup/PorsiyonFiyatlari/PorsiyonFiyatlari";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [tanimlarDropdownOpen, setTanimlarDropdownOpen] = useState(false);
  const [stokDropdownOpen, setStokDropdownOpen] = useState(false);
  const [salonDropdownOpen, setSalonDropdownOpen] = useState(false);
  const [porsiyonTanimlama, setPorsiyonTanimlama] = useState(false);
  const [salonlarimDropdownOpen, setSalonlarimDropdownOpen] = useState(false);
  const [stokGrupPopup, setStokGrupPopup] = useState(false);
  const [stokPorsiyonlariPopup, setStokPorsiyonlariPopup] = useState(false);
  const [stokViewPopup, setStokViewPopup] = useState(false);
  const [salons, setSalons] = useState([]);

  const API_BASE_URl = "http://50.114.185.199:8054/api";

  const [popup, setPopup] = useState({
    isOpen: false,
    type: null,
  });

  const [salonAdi, setSalonAdi] = useState("");
  const [salonNumarasi, setSalonNumarasi] = useState("");

  const { user, logout } = useContext(AuthContext);

  const tanimlarDropdownRef = useRef(null);
  const stokDropdownRef = useRef(null);
  const popupRef = useRef(null);

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const toggleTanimlarDropdown = () =>
    setTanimlarDropdownOpen(!tanimlarDropdownOpen);
  const toggleStokDropdown = () => setStokDropdownOpen(!stokDropdownOpen);

  const openPopup = (type) => {
    // Popup'ı açmadan önce açık olan tüm dropdown'ları kapat
    setTanimlarDropdownOpen(false);
    setStokDropdownOpen(false);
    setSalonDropdownOpen(false);
    setSalonlarimDropdownOpen(false);
    // Popup'ı aç
    setPopup({ isOpen: true, type });
  };

  const closePopup = () => {
    setPopup({ isOpen: false, type: null });
    setSalonAdi("");
    setSalonNumarasi("");
  };

  const fetchSalons = async () => {
    const userDataString = localStorage.getItem("user");
    const userObject = JSON.parse(userDataString);
    const token = userObject.token;

    try {
      const res = await fetch(`${API_BASE_URl}/Salonlar/getall`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Salonlar yüklenemedi.");
      }
      const salonlar = await res.json();
      setSalons(salonlar);
    } catch (error) {
      console.error("Salonlar yüklenirken hata oluştu:", error);
      setSalons([]);
    }
    setSalonlarimDropdownOpen(!salonlarimDropdownOpen);
  };

  const addSalon = async () => {
    const userDataString = localStorage.getItem("user");
    const userObject = JSON.parse(userDataString);
    const token = userObject.token;

    try {
      const res = await fetch(`${API_BASE_URl}/Salonlar/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          salonAdi: salonAdi,
          siraNo: 1,
          aktif: true,
        }),
      });

      if (!res.ok) {
        throw new Error("Salon ekleme islemi basarisiz oldu");
      }
      const response = await res.json();
      console.log(response);
    } catch (err) {
      console.log(err);
    }
    closePopup();
  };

  // --- useEffect bloğu ---
  useEffect(() => {
    function handleClickOutside(event) {
      // Tıklamanın bir dropdown butonu veya pop-up'ın kendisi olup olmadığını kontrol et
      const isDropdownButton =
        tanimlarDropdownRef.current?.contains(event.target) ||
        stokDropdownRef.current?.contains(event.target);
      const isPopup = popupRef.current?.contains(event.target);

      if (isDropdownButton || isPopup) {
        return;
      }

      // Tıklama dışarıdaysa tüm dropdown'ları kapat
      setTanimlarDropdownOpen(false);
      setStokDropdownOpen(false);
      setSalonDropdownOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [salonDropdownOpen]);
  // --- useEffect bloğu sonu ---

  return (
    <>
      <nav className={styles.navbar}>
        <div className={styles.logo}>LezzetRest</div>

        <div className={`${styles.navLinks} ${menuOpen ? styles.active : ""}`}>
          {user?.role === "user" && (
            <div className={styles.dropdownContainer} ref={tanimlarDropdownRef}>
              <button
                onClick={toggleTanimlarDropdown}
                className={styles.dropdownBtn}
              >
                Tanımlar ▾
              </button>

              {tanimlarDropdownOpen && (
                <div className={styles.dropdown}>
                  <button
                    onClick={() => setSalonDropdownOpen(!salonDropdownOpen)}
                  >
                    Salon ▸
                  </button>
                  {salonDropdownOpen && (
                    <div className={styles.subDropdown}>
                      <button onClick={() => openPopup("addSalon")}>
                        Salon Ekle
                      </button>
                      <button onClick={() => openPopup("view")}>
                        Salon Görüntüle
                      </button>
                      <button onClick={() => openPopup("updateSalon")}>
                        Salon Guncelle
                      </button>
                    </div>
                  )}
                  <Link to="/dashboard" className={styles.dropdownItemLink}>
                    Salonlarim
                  </Link>
                  <button
                    onClick={() => setPorsiyonTanimlama(!porsiyonTanimlama)}
                  >
                    Porsiyon Tanımla
                  </button>
                  <Link
                    to="/porsiyon-fiyatlari"
                    className={styles.dropdownItemLink}
                  >
                    Porsiyonlar
                  </Link>
                  {/* {salonlarimDropdownOpen && (
                    <div className={styles.subDropdown}>
                      {salons.map((salon) => (
                        <Link key={salon.id} to={`/salon/${salon.salonId}`}>
                          {salon.salonAdi}
                        </Link>
                      ))}
                    </div>
                  )} */}
                  <Link to="#">Eleman 6</Link>
                </div>
              )}
            </div>
          )}

          {user?.role === "user" && (
            <div className={styles.dropdownContainer} ref={stokDropdownRef}>
              <button
                onClick={toggleStokDropdown}
                className={styles.dropdownBtn}
              >
                Stok İşlemleri ▾
              </button>
              {stokDropdownOpen && (
                <div className={styles.dropdown}>
                  <button
                    onClick={() => setSalonDropdownOpen(!salonDropdownOpen)}
                  >
                    İşlemler ▸
                  </button>
                  {salonDropdownOpen && (
                    <div className={styles.subDropdown}>
                      <Link to="/stok" className={styles.dropdownItemLink}>
                        Stok Oluştur
                      </Link>
                      <Link onClick={() => setStokPorsiyonlariPopup(true)} className={styles.dropdownItemLink}>
                        Porsiyon Fiyatlari
                      </Link>
                      <button onClick={() => setStokGrupPopup(true)}>
                        Stok Grubu Oluştur
                      </button>
                      <Link
                        to="/stok/goruntule"
                        className={styles.dropdownItemLink}
                      >
                        Stok Görüntüle
                      </Link>
                      <button onClick={() => openPopup("deleteStock")}>
                        Stok Sil
                      </button>

                      <button onClick={() => openPopup("updateStock")}>
                        Stok Guncelle
                      </button>
                    </div>
                  )}
                  <button onClick={fetchSalons}>Stoklarim ▸</button>
                </div>
              )}
            </div>
          )}
          <Link className={styles.dropdownBtn} to="/">Ana Sayfa</Link>
          <Link className={styles.dropdownBtn} to="/authentication">Yetkilendirme</Link>
          <Link className={styles.dropdownBtn} to="/muhasebe">Muhasebe</Link>
          <Link className={styles.dropdownBtn} to="/siparis-list-garson">Siparişler</Link>
         
          {!user && (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
          {user && (
            <>
              <button className={styles.dropdownBtn} onClick={logout}>
                Logout
              </button>
              <span className={styles.username}>{user.username}</span>
            </>
          )}
          {user?.role === "admin" && <Link to="/admin">Yönetim Paneli</Link>}
        </div>
        <div className={styles.hamburger} onClick={toggleMenu}>
          <div className={styles.bar}></div>
          <div className={styles.bar}></div>
          <div className={styles.bar}></div>
        </div>
      </nav>

      {popup.isOpen && (
        <div className={styles.popupOverlay} ref={popupRef}>
          <div className={styles.popup}>
            {popup.type === "addSalon" && (
              <>
                <h2>Salon Ekle</h2>
                <div className={styles.row}>
                  <input
                    type="text"
                    placeholder="Salon adi"
                    value={salonAdi}
                    onChange={(e) => setSalonAdi(e.target.value)}
                  />
                </div>
                <div className={styles.row}>
                  <input
                    type="text"
                    placeholder="Salon Numarasi"
                    value={salonNumarasi}
                    onChange={(e) => setSalonNumarasi(e.target.value)}
                  />
                </div>
                <button onClick={addSalon}>Kaydet</button>
              </>
            )}

            {popup.type === "deleteSalon" && (
              <>
                <h2>Salon Sil</h2>
                <p>Silmek istediğiniz salondan emin misiniz?</p>
                <button onClick={() => console.log("Salon silindi")}>
                  Evet, Sil
                </button>
              </>
            )}

            {popup.type === "updateSalon" && (
              <>
                <h2>Salon Güncelle</h2>
                <p>Güncellenecek salon bilgileri burada olacak.</p>
                <button onClick={() => console.log("Salon güncellendi")}>
                  Güncelle
                </button>
              </>
            )}

            {popup.type === "deleteStock" && (
              <>
                <h2>Stok Sil</h2>
                <p>Silmek istediğiniz stoktan emin misiniz?</p>
                <button onClick={() => console.log("Stok silindi")}>
                  Evet, Sil
                </button>
              </>
            )}

            {popup.type === "updateStock" && (
              <>
                <h2>Stok Güncelle</h2>
                <p>Güncellenecek stok bilgileri burada olacak.</p>
                <button onClick={() => console.log("Stok güncellendi")}>
                  Güncelle
                </button>
              </>
            )}

            {popup.type === "viewStock" && (
              <>
                <StokViewPopup
                  onClose={() => setStokViewPopup(false)}
                  // ...diğer prop'lar
                />
              </>
            )}

            <button onClick={closePopup}>Kapat</button>
          </div>
        </div>
      )}

      {stokGrupPopup && (
        <StokGrupPopup
          isOpen={stokGrupPopup}
          onClose={() => setStokGrupPopup(false)}
          // ...diğer prop'lar
        />
      )}
      {stokPorsiyonlariPopup  && (
        <StokPorsiyonFiyatPopup
          show={stokPorsiyonlariPopup}
          onClose={() => setStokPorsiyonlariPopup(false)}
          // ...diğer prop'lar
        />
      )}

      
      {/*//* Popuplar karisti bir arar */}

      {porsiyonTanimlama && (
        <PorsiyonTanimlama
          isOpen={porsiyonTanimlama}
          onClose={() => {
            setPorsiyonTanimlama(false);
            
          }}
        />
      )}
    </>
  );
}
