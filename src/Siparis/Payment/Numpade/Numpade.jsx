import React, { useState } from "react";
import styles from "./Numpade.module.css";

const Numpade = ({ isOpen, onCloseNumpade, onSubmit }) => {
  const [value, setValue] = useState("");

  if (!isOpen) return null;

  const handleNumberClick = (num) => {
    setValue((prev) => prev + num);
  };

  const handleClear = () => {
    setValue("");
  };

const handleSubmit = () => {
  if (!value) return;

  onSubmit(Number(value));
  setValue("");
  onCloseNumpade();
};

  return (
    <div className={styles.overlay}>
      <div className={styles.popup} onClick={(e) => e.stopPropagation()}>
        {/*stopPropagation ile parent popup'ın click olayını engelledik*/}
        <div className={styles.header}>
          <h3>Sayı Giriniz</h3>
          <button className={styles.closeBtn} onClick={onCloseNumpade}>
            ✕
          </button>
        </div>

        <div className={styles.display}>
          {value || "0"}
        </div>

        <div className={styles.keypad}>
          {[1,2,3,4,5,6,7,8,9].map((num) => (
            <button
              key={num}
              className={styles.key}
              onClick={() => handleNumberClick(num)}
            >
              {num}
            </button>
          ))}

          <button
            className={`${styles.key} ${styles.clear}`}
            onClick={handleClear}
          >
            C
          </button>

          <button
            className={styles.key}
            onClick={() => handleNumberClick(0)}
          >
            0
          </button>

          <button
            className={`${styles.key} ${styles.ok}`}
            onClick={handleSubmit}
          >
            OK
          </button>
        </div>

        <button className={styles.bottomClose} onClick={onCloseNumpade}>
          Kapat
        </button>
      </div>
    </div>
  );
};

export default Numpade;