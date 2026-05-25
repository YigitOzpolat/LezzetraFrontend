import { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // loading state

  // JWT parse fonksiyonu
  const parseJwt = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (err) {
      console.error("JWT parse hatası:", err);
      return null;
    }
  };

  // Sayfa yenilense bile localStorage'dan kullanıcıyı al
  useEffect(() => {
    
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        const parsedToken = parseJwt(parsedUser.token);

        setUser({
          username: parsedUser.username || parsedToken?.username || "Kullanıcı",
          token: parsedUser.token,
          role: parsedToken?.rol || parsedUser.role || "user",
        });
      } catch (err) {
        console.error("LocalStorage parse hatası:", err);
        localStorage.removeItem("user");
      }
    }
    setLoading(false); // user state hazır
  }, []);

  // Login işlemi
  const login = ({ username, token, role }) => {
    const parsedToken = parseJwt(token);
    const userData = {
      username: username || parsedToken?.username || "Kullanıcı",
      token,
      role: parsedToken?.rol || role || "user",
    };
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    navigate("/dashboard");
  };

  // Logout işlemi
  const logout = () => {
    localStorage.removeItem("user");
     localStorage.removeItem("token");
    setUser(null);
    navigate("/login");
  };

  // Rol bazlı yetki kontrolü
  const isAuthorized = (roles) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthorized, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
