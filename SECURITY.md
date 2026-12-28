# Keamanan dashboard

## Kontrol yang sudah diterapkan

- Sesi Admin/Superadmin disimpan di PostgreSQL. Cookie berisi token acak; database menyimpan hash SHA-256 token. Token tidak ditaruh di URL maupun penyimpanan JavaScript.
- Cookie sesi `HttpOnly`, `SameSite=Strict`, host only dan `Secure` saat `NODE_ENV=production` melalui HTTPS. Logout dan reset password Admin mencabut sesi di server.
- Server menolak sesi setelah 30 menit tanpa aktivitas pengguna. Panggilan pembacaan data tidak memperpanjang waktu aktivitas. Aktivitas UI memicu pembaruan sesi maksimal sekali per menit. Sesi berakhir mutlak setelah 8 jam.
- Password dihash dengan bcrypt cost 12. Tiga kegagalan berurutan mengunci akun selama 15 menit. Login dibatasi 20 request per IP per 15 menit pada satu proses API.
- Email dan password menolak spasi serta karakter tak terlihat pada form dan API. Password yang mengandung spasi tidak dipotong atau dinormalisasi diam-diam.
- Seluruh endpoint data membutuhkan sesi. Role dan wilayah diperiksa di server. Admin wajib memiliki wilayah. Relasi meter dan pelanggan diperiksa agar tidak melintasi wilayah.
- Operasi tulis memakai JSON, header AJAX, dan pemeriksaan Origin. API tidak mengaktifkan CORS lintas origin. Query memakai parameter SQL dan input divalidasi dengan Zod.
- Helmet pada API; web mengirim `nosniff`, `no-referrer`, larangan frame, serta CSP dasar. Respons API memakai `Cache-Control: no-store`.
- Audit mencatat login, kegagalan login, pembacaan daftar sensitif, perubahan data, dan penolakan role/wilayah. Penolakan ditandai `Perlu tinjau`; Superadmin dapat memberi catatan dan menandai selesai. Keputusan hapus pelanggan dilakukan dalam transaksi database.

## Batas yang perlu ditutup sebelum rilis internet

- PostgreSQL lokal yang ditemukan menggunakan `trust` untuk koneksi localhost. Jangan pakai konfigurasi ini untuk server. Gunakan SCRAM, TLS, akun database khusus dengan izin minimum, segmentasi jaringan, dan backup yang diuji.
- Cookie `Secure` memerlukan HTTPS pada domain produksi. Pastikan reverse proxy meneruskan `Set-Cookie`, hanya origin web resmi yang diterima, dan `TRUST_PROXY_HOPS` disetel sesuai jalur proxy yang sebenarnya.
- Batas laju login saat ini ada di memori proses. Untuk beberapa instance API, pindahkan ke Redis atau edge limiter agar konsisten. WAF/CDN dan mitigasi DDoS upstream tetap diperlukan; aplikasi saja tidak dapat menjamin tahan DDoS.
- OTP email untuk Admin dan pelanggan, reset password pelanggan, integrasi pembayaran, serta koneksi perangkat nyata belum tersedia. Jangan gunakan akun dummy atau data dummy di produksi.
- Audit adalah penanda berbasis aturan sederhana, bukan deteksi anomali otomatis yang lengkap. Tambahkan korelasi IP/perangkat secara hati-hati, aturan agregasi kejadian, alerting, retensi, dan penyimpanan audit yang tidak dapat diubah oleh role aplikasi.
- Tambahkan CSP dengan nonce untuk skrip setelah pengujian terhadap build Next.js, pemindaian dependensi dan secret, uji penetrasi, pengujian otorisasi per endpoint, monitoring, serta proses patch sebelum rilis.
- Pengaturan draft integrasi di `localStorage` hanya untuk identitas perangkat dan jadwal nonrahasia. Kredensial vendor harus disimpan di server secret manager.
- Untuk gateway LTE/SIM, database aplikasi hanya menyimpan operator dan empat digit terakhir ICCID. Detail modem/SIM dan kredensial APN, bila diperlukan, harus ditangani oleh sistem rahasia di server.

Tidak ada konfigurasi aplikasi yang dapat menjamin sistem “tidak mungkin dibobol”. Rilis publik harus melewati pengujian dan pengamanan infrastruktur di atas.
