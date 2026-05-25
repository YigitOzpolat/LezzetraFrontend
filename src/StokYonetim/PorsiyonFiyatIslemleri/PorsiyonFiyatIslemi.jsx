import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import styles from "./PorsiyonFiyatIslemi.module.css";
import NewPorsiyonFiyatModal from "./YeniPorsiyonTipiFiyatPopup/NewPorsiyonFiyatModal";

const PorsiyonFiyatIslemi = ({ stokFiyatDto }) => {
  const { stokId } = useParams();
  const [list, setList] = useState([]);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [fiyat, setFiyat] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showNewPorsiyonFiyatModal, setShowNewPorsiyonFiyatModal] =
    useState(false);
  const [selectedKatsayi, setSelectedKatsayi] = useState("");

  const API_URL = "http://50.114.185.199:8054/api";

  // API çağrısı
  const fetchData = async () => {
    setLoading(true);
    setLoading(false); // burayi tekrar duzenleyecegim
  };

  // Sayfa açılınca çalışır
  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedItem?.fiyat) {
      setFiyat(selectedItem.fiyat);
    } else {
      setFiyat("");
    }
  }, [selectedItem]);

  useEffect(() => {
    if (stokId) {
      getFiyatDtoByStokId(stokId);
    } else {
      setList(stokFiyatDto || []);
    }
  }, [stokId, stokFiyatDto]);

  // Edit butonu
  const handleEdit = (item) => {
    setSelectedItem(item);
    setShowModal(true);
  };

  const getFiyatDtoByStokId = async (stokId) => {
    try {
      const res = await fetch(
        `${API_URL}/StokFiyatlari/getfiyatdtolistbystokid?stokId=${stokId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (!res.ok) {
        throw new Error("API isteği başarısız");
      }

      const data = await res.json();
      setList(data);
    } catch (err) {
      console.error("Hata:", err);
    }
  };

  const editPorsiyonFiyat = async (porsinFiyat) => {
    try {
      if (porsinFiyat?.toString().trim() === "") return;

      const fiyat = parseFloat(porsinFiyat);

      if (isNaN(fiyat)) {
        alert("Geçerli bir fiyat girin");
        return;
      }

      const updatedItem = {
        ...selectedItem,
        fiyat,
      };

      const response = await fetch(`${API_URL}/StokFiyatlari/update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(updatedItem),
      });

      if (!response.ok) {
        throw new Error("Güncelleme başarısız");
      }

      const data = await response.text();

      console.log(data);
    } catch (error) {
      console.error(error);
    } finally {
      setShowModal(false);
    }
    setShowModal(false);
  };

  // Delete butonu (şimdilik sadece console)
  const handleDelete = (id) => {
    console.log("Silinecek ID:", id);
  };

  return (
    <>
      <div className={styles.container}>
        <p>Porsiyon Fiyat Listesi</p>

        {loading ? (
          <p>Yükleniyor...</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Stok Adı</th>
                <th>Porsiyon</th>
                <th>Katsayı</th>
                <th>Fiyat</th>
                <th>Başlama</th>
                <th>Bitiş</th>
                <th>İşlemler</th>
                <th>
                  <button
                    onClick={() => {
                      setSelectedItem(null);
                      setShowNewPorsiyonFiyatModal(true);
                    }}
                    className={styles.addBtn}
                  >
                    +
                  </button>
                </th>
              </tr>
            </thead>

            <tbody>
              {list.map((item) => (
                <tr key={item.stokFiyatId}>
                  <td>{item.stokFiyatId}</td>
                  <td>{item.stokAdi}</td>
                  <td>{item.porsiyonAdi}</td>
                  <td>{item.katsayi}</td>
                  <td>{item.fiyat ?? "-"}</td>

                  <td>
                    {item.baslamaTarih
                      ? new Date(item.baslamaTarih).toLocaleString("tr-TR")
                      : "-"}
                  </td>

                  <td>
                    {item.bitisTarih
                      ? new Date(item.bitisTarih).toLocaleString("tr-TR")
                      : "-"}
                  </td>

                  <td>
                    <button
                      className={styles.editBtn}
                      onClick={() => handleEdit(item)}
                    >
                      Edit
                    </button>

                    <button
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(item.stokFiyatId)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ===================== */}
      {/* EDIT MODAL */}
      {/* ===================== */}

      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Düzenle</h3>

            {selectedItem && (
              <>
                <p>
                  <b>Stok:</b> {selectedItem.stokAdi}
                </p>

                <p>
                  <b>Fiyat:</b>
                  <input
                    type="text"
                    value={fiyat}
                    onChange={(e) => setFiyat(e.target.value)}
                    placeholder="Porsiyon Fiyatı"
                  />
                </p>

                <button onClick={() => editPorsiyonFiyat(fiyat)}>
                  Güncelle
                </button>
              </>
            )}

            <button onClick={() => setShowModal(false)}>Kapat</button>
          </div>
        </div>
      )}

      {/* ===================== */}
      {/* NEW ITEM MODAL */}
      {/* ===================== */}

      {showNewPorsiyonFiyatModal && (
        <NewPorsiyonFiyatModal
          show={showNewPorsiyonFiyatModal}
          setShowNewPorsiyonFiyatModal={setShowNewPorsiyonFiyatModal}
          selectedItem={selectedItem}
          API_URL={API_URL}
        />
      )}
    </>
  );
};

export default PorsiyonFiyatIslemi;
