import React, { useEffect } from "react";
import styles from "./SuccessPopup.module.css";

const SuccessPopup = ({ message = "İşlem Başarılı!", onClose, duration = 1500 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <div className={styles.overlay}>
      <div className={styles.popup}>
        <div className={styles.checkmark}>
          <svg viewBox="0 0 52 52">
            <circle className={styles.checkmarkCircle} cx="26" cy="26" r="25" fill="none" />
            <path className={styles.checkmarkCheck} fill="none" d="M14 27l7 7 16-16" />
          </svg>
        </div>
        <div className={styles.message}>{message}</div>
      </div>
    </div>
  );
};

export default SuccessPopup;
