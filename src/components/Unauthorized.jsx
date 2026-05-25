// Unauthorized.jsx
import React from "react";
import { Link } from "react-router-dom";

const Unauthorized = () => {
  return (
    <div  >
      <h1>🚫 Yetkisiz Erişim</h1>
      <p>Bu sayfayı görüntüleme yetkiniz yok.</p>
      <Link to="/login" >
        Giriş Sayfasına Dön
      </Link>
    </div>
  );
};

export default Unauthorized;
