import React, { useState } from "react";
import styles from "./SiparisPorsiyonView.module.css";

const SiparisPorsiyonView = ({ porsiyonlar, onSelect }) => {
  const [selectedId, setSelectedId] = useState(null);

  const handleClick = (porsiyon) => {
    console.log("Seçilen porsiyon:", porsiyon);
    setSelectedId(porsiyon.stokFiyatId);

    if (onSelect) {
      onSelect(porsiyon); // parent'a seçilen porsiyonu gönder
    }
  };

  return (
    <div className={styles.container}>
      {porsiyonlar.map((porsiyon) => (
        <button
          key={porsiyon.stokFiyatId}
          className={`${styles.porsiyonButton} ${
            selectedId === porsiyon.stokFiyatId ? styles.active : ""
          }`}
          onClick={() => handleClick(porsiyon)}
        >
          <span className={styles.porsiyonName}>{porsiyon.porsiyonAdi}</span>
          <span className={styles.price}>{porsiyon.fiyat} ₺</span>
        </button>
      ))}
    </div>
  );
};

export default SiparisPorsiyonView;