import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import Register from "./Register/Register";
import Navbar from "./Navbar/Navbar"
import MainPage from "./MainPage/MainPage"
import Login from "./Login/Login";
import Dashboard from "./Dashboard/Dashboard";
import AdminPage from "./Admin/AdminPage";
import StokYonetim from "./StokYonetim/StokYonetim";
import StokViewScreen from "./StokYonetim/StokViewEkrani/StokView";
import ProtectedRoute from "./route/ProtectedRoute";
import StokYonetimEdit from "./StokYonetim/StokYonetimEdit";
import Siparis from './Siparis/Siparis';
import StokFiyat from './StokYonetim/StokFiyat/StokFiyat';
import Unauthorized from "./components/Unauthorized";
import AuthenticationScreen from "./Authentication/Authentication"
import PorsiyonFiyatEkrani from "./Siparis/PorsiyonFiyatlariEkrani/PorsiyonFiyatEkrani";
import PorsiyonFiyatIslemi from "./StokYonetim/PorsiyonFiyatIslemleri/PorsiyonFiyatIslemi";
import KasiyerSiparisListesi from "./Siparis/SiparisListesi/SiparisListesi";

import Recete from "./StokYonetim/StokKartiRecete/StokKartiRecete";
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />

        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/register" element={<Register />} />
          <Route path="/authentication" element={<AuthenticationScreen />} />         
          
          <Route path="/login" element={<Login />} />
          <Route path="/stok" element={<StokYonetim />} />
          <Route path="/stok/:stokId" element={<StokYonetim />} />
          <Route path="/stok/:stokId" element={<StokYonetimEdit />} />
          <Route path="/stok/goruntule" element={<StokViewScreen />} />
          <Route path="/stok/recete" element={<Recete />} />

          <Route path="/Siparis" element={<Siparis />} />
          <Route path="/siparis-list-garson" element={<KasiyerSiparisListesi />} />
          <Route path="/Fiyat" element={<StokFiyat />} />
          <Route path="/porsiyon-fiyatlari" element={<PorsiyonFiyatEkrani />} />
           

          <Route path="/dashboard" 
            element={
              <ProtectedRoute allowedRoles={["user","admin"]}>
                <Dashboard />
              </ProtectedRoute>
            } 
          />

          <Route path="/admin" 
            element={
              <ProtectedRoute allowedRoles={["user","admin"]}> 
                <AdminPage />
              </ProtectedRoute>
            } 
          />

          <Route path="/unauthorized" element={<Unauthorized />} />
        </Routes>
        
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
