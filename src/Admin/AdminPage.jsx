import React from "react";

const AdminPage = () => {
  return (
    <div>
      <h1>Admin Paneli</h1>
      <p>Bu sayfa sadece admin kullanıcılar tarafından görüntülenebilir.</p>
      
      {/* Buraya admin için ekstra içerikler ekleyebilirsin */}
      <ul>
        <li>Kullanıcı Yönetimi</li>
        <li>Raporlar</li>
        <li>Sistem Ayarları</li>
      </ul>
    </div>
  );
};

export default AdminPage;
