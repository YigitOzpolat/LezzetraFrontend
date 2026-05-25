import { useContext, useState, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import styles from "./Dashboard.module.css";
import { useNavigate } from "react-router-dom";
import MasaDetayPopup from "./MasaDetay/MasaDetayPopup";
import MasaEklePopup from "./MasaDetay/MasaEklePopup";

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [salons, setSalons] = useState([]);
  const [selectedSalon, setSelectedSalon] = useState(null);
  const [masalar, setMasalar] = useState([]);
  const [selectedMasa, setSelectedMasa] = useState(null);
  const [isAddingMasa, setIsAddingMasa] = useState(false);

  const API_BASE_URL = "http://50.114.185.199:8054/api";
  const navigate = useNavigate();

  const getSalons = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/Salonlar/getall`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!res.ok) throw new Error("Salonlar yüklenemedi.");
      const salonlar = await res.json();
      setSalons(salonlar);
    } catch (error) {
      console.error("Salonlar yüklenirken hata:", error);
      setSalons([]);
    }
  };

  useEffect(() => {
    getSalons();
  }, []);

  const getSalonDetail = async (salonId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/Masalar/getallmasadurum`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!res.ok) throw new Error("Masalar yüklenemedi.");
      const allTables = await res.json();
      const filteredTables = allTables.filter((m) => m.salonId === salonId);
      console.log("Seçilen salonun masaları:", filteredTables);
      console.log("Seçilen salonun masaları:", filteredTables);
      setMasalar(filteredTables);
    } catch (error) {
      console.error("Masa yüklenirken hata:", error);
      setMasalar([]);
    }
  };

  const handleButtonClick = (salon) => {
    setSelectedSalon(salon);
    setMasalar([]);
    setSelectedMasa(null);
    getSalonDetail(salon.salonId);
  };

  const handleMasaButtonClick = (masa) => {
    setSelectedMasa(masa);
    navigate("/siparis", { state: { masaData: masa } });
  };

  const getStatusClass = (masa) => {
     console.log("Masa durumu ID'si:", masa); // Durum ID'sini kontrol etmek için log ekledik
     console.log("Masa durumu ID'si:", masa); // Durum ID'sini kontrol etmek için log ekledik
    switch (masa.siparisDurumTanimId) {
      case 1:
        return styles.statusYellow;
        case 2:
        return styles.statusRed;
      case 3:
        return styles.statusGreen;
      case 4:
        return styles.statusBlue;
      case null:
        return styles.statusGreen; // Eğer null gelirse yeşil dönecek
      default:
        return styles.statusGreen; // undefined veya başka bir boş durumda da yeşil kalması için
    }
  };
  const handleAddMasa = async (newMasa) => {
    try {
      const userData = JSON.parse(localStorage.getItem("user"));
      const masaData = {
        salonId: selectedSalon.salonId,
        masaAdi: newMasa.masaAdi,
        masaNo: newMasa.masaNo,
        aktif: newMasa.aktif,
        siraNo: 1,
        renkTanimID: 1,
        genislik: 1,
        yukseklik: 1,
      };
      const response = await fetch(`${API_BASE_URL}/Masalar/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userData.token}`,
        },
        body: JSON.stringify(masaData),
      });
      if (!response.ok) throw new Error("Hata oluştu.");
      setIsAddingMasa(false);
      getSalonDetail(selectedSalon.salonId);
    } catch (error) {
      console.error(error);
    }
  };

  const handleUpdateMasa = async (updatedMasa) => {
    try {
      const response = await fetch(`${API_BASE_URL}/Masalar/update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(updatedMasa),
      });
      if (response.ok) {
        setSelectedMasa(null);
        getSalonDetail(selectedSalon.salonId);
      }
    } catch (error) {
      console.error(error);
    }
  };

  if (!user) return <div className={styles.loading}>Yükleniyor...</div>;

  return (
    <div className={styles.dashboardWrapper}>
      <div className={styles.headerSection}>
        <div className={styles.salonButtonsContainer}>
          {salons.map((salon) => (
            <button
              key={salon.salonId}
              className={`${styles.salonButton} ${selectedSalon?.salonId === salon.salonId ? styles.activeSalon : ""}`}
              onClick={() => handleButtonClick(salon)}
            >
              {salon.salonAdi}
            </button>
          ))}
        </div>
      </div>

      {selectedSalon && (
        <div className={styles.contentSection}>
          <div className={styles.sectionTitle}>
            <h3>{selectedSalon.salonAdi} - Masalar</h3>
            <span className={styles.masaCount}>{masalar.length} Masa</span>
          </div>

          <div className={styles.masaGrid}>
            <div className={styles.masaGrid}>
              {masalar.map((masa) => (
                <div
                  key={masa.masaId}
                  // getStatusClass içerisine sadece ID'yi değil, tüm 'masa' nesnesini gönderiyoruz
                  className={`${styles.masaCard} ${getStatusClass(masa)}`}
                  onClick={() => handleMasaButtonClick(masa)}
                >
                  <div className={styles.masaIconWrapper}>
                    <img
                      src="dsan43dfcg.png"
                      alt="Masa"
                      className={styles.masaImage}
                    />
                  </div>
                  <div className={styles.masaInfoMain}>
                    <span className={styles.masaName}>{masa.masaAdi}</span>
                    <span className={styles.personCount}>5 Kişi</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <button
        className={styles.floatingAddButton}
        onClick={() => setIsAddingMasa(true)}
      >
        +
      </button>

      {user.role === "admin" && selectedMasa && (
        <MasaDetayPopup
          masa={selectedMasa}
          onClose={() => setSelectedMasa(null)}
          onUpdate={handleUpdateMasa}
        />
      )}

      {isAddingMasa && (
        <MasaEklePopup
          onClose={() => setIsAddingMasa(false)}
          onAdd={handleAddMasa}
        />
      )}
    </div>
  );
};

export default Dashboard;
