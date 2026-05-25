import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import styles from "./Register.module.css";

function Register() {
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    isim: "",
    confirmPassword: "",
  });

  const API_BASE_URL = "http://50.114.185.199:8054/api";

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError("Şifreler eşleşmiyor, lütfen kontrol ediniz!");
      setSuccess("");
      return;
    }

    try {
      setError("");
      setSuccess("");

      const res = await fetch(`${API_BASE_URL}/Auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ePosta: formData.email,
          sifre: formData.password,
          ad: formData.isim,
          soyad: "soyadi1",
          kullaniciAdi: formData.username,
          kullaniciTipiID: 1,
          baglantiHashCode: "hash124bit",
          rolID: 1,
        }),
      });

      if (!res.ok) {
 
        throw new Error("Kayit Basarisiz oldu");
      }
      const response = await res.json();
      console.log(response);

      const token = response.token;

    
      const parseJwt = (token) => {
        try {
          const base64Url = token.split(".")[1];
          const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
          const jsonPayload = decodeURIComponent(
            atob(base64)
              .split("")
              .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
              .join("")
          );
          return JSON.parse(jsonPayload);
        } catch (err) {
          console.error("JWT parse hatası:", err);
          return null;
        }
      };

      const parsedToken = parseJwt(token);
      const userRole = parsedToken?.rol || "user"; // JWT içinden rol al, yoksa default 'user'
      console.log(parsedToken);
       
      login({
        username: formData.username,
        token: token,
        role: userRole,
      });

      setSuccess("Kayit Basarili!");

      setFormData({
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        isim: "",
      });

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className={styles.registerWrapper}>
      <div className={styles.registerContainer}>
        <h2 className={styles.title}>Kayıt Ol</h2>
        <form onSubmit={handleSubmit} className={styles.form}>
          <input
            type="text"
            name="username"
            placeholder="Kullanıcı Adı"
            value={formData.username}
            onChange={handleChange}
            required
            className={styles.input}
          />
          <input
            type="email"
            name="email"
            placeholder="E-Posta"
            value={formData.email}
            onChange={handleChange}
            required
            className={styles.input}
          />
          <input
            type="text"
            name="isim"
            placeholder="Adinizi Giriniz"
            value={formData.isim}
            onChange={handleChange}
            required
            className={styles.input}
          />
          <input
            type="password"
            name="password"
            placeholder="Şifre"
            value={formData.password}
            onChange={handleChange}
            required
            className={styles.input}
          />
          <input
            type="password"
            name="confirmPassword"
            placeholder="Şifre Tekrar"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            className={styles.input}
          />

          {error && <p className={styles.errorMsg}>{error}</p>}
          {success && <p className={styles.successMsg}>{success}</p>}

          <button type="submit" className={styles.submitBtn}>
            Kayıt Ol
          </button>
        </form>
      </div>
    </div>
  );
}

export default Register;
