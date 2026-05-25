import React, { useEffect, useState } from 'react';
import styles from './StokFiyat.module.css';

const StokFiyat = () => {
    const [stoklar, setStoklar] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Token'ı localStorage'dan almayı varsayıyoruz.
    // Projenize göre bu kısmı değiştirebilirsiniz.
    const token = localStorage.getItem('token'); 

    // API'den verileri çekme (Token ile)
    useEffect(() => {
        if (!token) {
            setError('Yetkilendirme token\'ı bulunamadı.');
            setLoading(false);
            return;
        }

        fetch('http://localhost:8080/api/StokDTO', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`, 
                'Content-Type': 'application/json',
            },
        })
        .then(response => {
            if (!response.ok) {
                // Hatalı yanıt için özel durumlar (401, 403 vb.)
                if (response.status === 401) {
                    throw new Error('Yetkisiz erişim. Lütfen tekrar giriş yapın.');
                }
                throw new Error('API yanıtı başarısız oldu.');
            }
            return response.json();
        })
        .then(data => {
            const stokDataWithPrices = data.map(stok => ({
                ...stok,
                yeniFiyat: stok.fiyat,
            }));
            setStoklar(stokDataWithPrices);
            setLoading(false);
        })
        .catch(err => {
            setError(err.message);
            setLoading(false);
        });
    }, [token]); // token değiştiğinde useEffect'in tekrar çalışmasını sağlar

    // Fiyat input'u değiştikçe state'i güncelleme
    const handleFiyatChange = (e, index) => {
        const newStoklar = [...stoklar];
        newStoklar[index].yeniFiyat = e.target.value;
        setStoklar(newStoklar);
    };

    // Güncellenen verileri API'ye gönderme (Token ile)
    const handleFiyatKaydet = async () => {
        if (!token) {
            alert('Yetkilendirme token\'ı bulunamadı. İşlem iptal edildi.');
            return;
        }

        try {
            const gonderilecekData = stoklar.map(stok => ({
                id: stok.id,
                stokKodu: stok.stokKodu,
                stokAdi: stok.stokAdi,
                fiyat: parseFloat(stok.yeniFiyat),
            }));

            const response = await fetch('http://localhost:8080/api/Gonder', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`, // Token'ı Authorization başlığına ekle
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(gonderilecekData),
            });

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error('Yetkisiz işlem. Token süresi dolmuş olabilir.');
                }
                throw new Error('Veri gönderme başarısız oldu.');
            }

            alert('Fiyatlar başarıyla güncellendi!');
        } catch (err) {
            alert('Hata oluştu: ' + err.message);
        }
    };

    if (loading) {
        return <div className={styles.container}>Yükleniyor...</div>;
    }

    if (error) {
        return <div className={styles.container}>Hata: {error}</div>;
    }

    return (
        <div className={styles.container}>
            <div className={`col-md-10 ${styles.tableContainer}`}>
                <table className={styles.stokTable}>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Stok Kodu</th>
                            <th>Stok Adı</th>
                            <th>Fiyat</th>
                        </tr>
                    </thead>
                    <tbody>
                        {stoklar.map((stok, index) => (
                            <tr key={stok.id}>
                                <td>{stok.id}</td>
                                <td>{stok.stokKodu}</td>
                                <td>{stok.stokAdi}</td>
                                <td>
                                    <input
                                        type="number"
                                        value={stok.yeniFiyat}
                                        onChange={(e) => handleFiyatChange(e, index)}
                                        className={styles.fiyatInput}
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className={styles.buttonContainer}>
                    <button onClick={handleFiyatKaydet} className={styles.saveButton}>
                        Fiyat Kaydet
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StokFiyat;