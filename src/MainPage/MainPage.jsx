import React from 'react';
import styles from './MainPage.module.css';  
import { Link } from 'react-router-dom'; 

const MainPage = () => {
  return (
    <div className={styles.mainContainer}>
    
      {/* Hero Section - Ana Tanıtım Alanı */}
      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            Kafe ve Restoran İşletmenizi Dijitalleştirin!
          </h1>
          <p className={styles.heroSubtitle}>
            Web Tabanlı Otomasyon Çözümümüzle İşletmenizi Geleceğe Taşıyın.
          </p>
          <div className={styles.heroButtons}>
            <Link to="/demo" className={`${styles.button} ${styles.primaryButton}`}>
              Ücretsiz Demo İste
            </Link>
            <Link to="/features" className={`${styles.button} ${styles.secondaryButton}`}>
              Özellikleri Keşfet
            </Link>
          </div>
        </div>
        <div className={styles.heroImage}>
          {/* Buraya canlı bir kafe/restoran sahnesinin resmi gelecek */}
          <img src="https://plus.unsplash.com/premium_photo-1661883237884-263e8de8869b?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8cmVzdGF1cmFudHxlbnwwfHwwfHx8MA%3D%3D" alt="Restoran Otomasyon Ekranı" />
        </div>
      </section>

      {/* Features Section - Özellikler */}
      <section className={styles.featuresSection}>
        <h2 className={styles.sectionTitle}>Neden Bizi Seçmelisiniz?</h2>
        <div className={styles.featureGrid}>
          <div className={styles.featureCard}>
            <i className={`${styles.icon} fas fa-tablet-alt`}></i> {/* FontAwesome ikonu */}
            <h3>Web Tabanlı Erişim</h3>
            <p>Her yerden, her cihazdan işletmenizi yönetin. Kurulum gerektirmez.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`${styles.icon} fas fa-chart-line`}></i> {/* FontAwesome ikonu */}
            <h3>Detaylı Raporlama</h3>
            <p>Satışları, envanteri ve performansı anlık olarak takip edin.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`${styles.icon} fas fa-cash-register`}></i> {/* FontAwesome ikonu */}
            <h3>Kolay Sipariş Yönetimi</h3>
            <p>Hızlı ve hatasız sipariş alımı, masa takibi ve ödeme işlemleri.</p>
          </div>
          <div className={styles.featureCard}>
            <i className={`${styles.icon} fas fa-users-cog`}></i> {/* FontAwesome ikonu */}
            <h3>Personel Yönetimi</h3>
            <p>Çalışanlarınızın performansını ve yetkilerini kolayca düzenleyin.</p>
          </div>
        </div>
      </section>

      {/* Testimonials Section - Müşteri Yorumları */}
      <section className={styles.testimonialsSection}>
        <h2 className={styles.sectionTitle}>Müşterilerimiz Ne Diyor?</h2>
        <div className={styles.testimonialCarousel}>
          <div className={styles.testimonialCard}>
            <p>"Sisteminiz sayesinde işletmemizdeki operasyonel hız %30 arttı! Çok memnunuz."</p>
            <h4>Ayşe Yılmaz</h4>
            <span>Bereket Kafe Sahibi</span>
          </div>
          <div className={styles.testimonialCard}>
            <p>"Kullanımı çok kolay ve anlaşılır. Personelimiz dakikalar içinde adapte oldu."</p>
            <h4>Mehmet Demir</h4>
            <span>Lezzet Durağı Restoran Müdürü</span>
          </div>
        </div>
      </section>

      {/* CTA Section - Harekete Geçirme */}
      <section className={styles.ctaSection}>
        <h2 className={styles.ctaTitle}>İşletmenizi Bir Üst Seviyeye Taşıyın!</h2>
        <p className={styles.ctaSubtitle}>
          Hemen şimdi ücretsiz demo talep edin ve farkı görün.
        </p>
        <Link to="/contact" className={`${styles.button} ${styles.primaryButton}`}>
          Bize Ulaşın
        </Link>
      </section>

      {/* Footer burada yer alabilir */}
      {/* <Footer /> */}
    </div>
  );
};

export default MainPage;