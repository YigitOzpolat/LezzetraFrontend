import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import styles from "./Login.module.css";

function Login() {
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const API_BASE_URL = "http://50.114.185.199:8054/api";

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${API_BASE_URL}/Auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ePosta: email, sifre: password }),
      });

      if (!res.ok) {
        throw new Error("Giriş basarisiz!");
      }

      const response = await res.json();
  
      const token = response.token;
       
       
      localStorage.setItem('token',token);

      const parsedToken = parseJwt(token);
  
      const userRole = parsedToken?.rol || response.rol || 'user';

      // AuthContext’e login
      login({
        username: response.username,
        token: token,
        role: userRole,
      });

    } catch (err) {
      setError(err.message);
    }
  };

return (
  <>
    <div className={styles.loginContainer}>
      <form onSubmit={handleSubmit} className={styles.loginForm}>
        <div className={styles.formHeader}>
          <h2>Giriş Yap</h2>
        </div>
        <div className={styles.inputGroup}>
          <input
            type="email"
            placeholder="E-Posta"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={styles.inputField}
          />
        </div>
        <div className={styles.inputGroup}>
          <input
            type="password"
            placeholder="Şifre"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={styles.inputField}
          />
        </div>
        {error && <p className={styles.errorMsg}>{error}</p>}
        <p>Click <a href="/Register">Register</a> If you haven't registered yet</p>
        <button type="submit" className={styles.submitButton}>
          Giriş Yap
        </button>
      </form>
    </div>
  </>
);
}

export default Login;
