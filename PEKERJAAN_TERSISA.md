# Pekerjaan tersisa

Daftar ini berisi pekerjaan yang belum selesai. Item yang sudah terimplementasi dan diuji dihapus dari daftar.

## Dashboard dan data

- [ ] Ganti data dummy dengan ingest pembacaan nyata dari perangkat. Dapatkan kontrak teknis vendor: endpoint atau LNS, autentikasi, contoh payload, Gateway EUI/Device EUI, alur LoRaWAN serta LTE/SIM, timestamp, suhu, RSSI/SNR, retry, dan batas laju.
- [ ] Implementasikan adapter ingest harian, idempotensi, validasi payload, retry, status sinkronisasi, alarm aktual, dan konfigurasi kredensial hanya di server/secret manager.
- [ ] Tambahkan data gateway nyata per wilayah, pemetaan banyak gateway ke satu wilayah, serta dukungan modem LTE gateway dan meter LTE langsung setelah spesifikasi perangkat terkonfirmasi. Saat ini hanya skema, metadata, CRUD, dan draft konfigurasi.
- [ ] Bangun alarm operasional lengkap: daftar/detail, acknowledgement, resolve, catatan, notifikasi, deduplikasi, dan ambang baterai/sinyal/data terlambat.
- [ ] Buat laporan harian/bulanan dan ekspor dengan filter wilayah, pelanggan, meter, tanggal, status pembacaan, suhu, dan RSSI.
- [ ] Tambahkan pagination, sorting server-side, indeks sesuai query produksi, serta indikator data hilang dan waktu pembacaan pada semua grafik.
- [ ] Buat panduan web terpisah untuk Admin/Superadmin dan panduan aplikasi pelanggan sesuai PRD.

## Akun, keamanan, dan audit

- [ ] Implementasikan OTP email Admin dan pelanggan, undangan akun, verifikasi email, lupa sandi, serta pembatasan pengiriman OTP. Akun dummy staf saat ini login dengan email/password tanpa OTP.
- [ ] Implementasikan akun aplikasi pelanggan dan alur reset password sementara oleh Admin, pencabutan sesi pelanggan, lalu wajib ganti password saat login berikutnya.
- [ ] Tambahkan impor batch pelanggan/meter dengan validasi, preview, transaksi, dan audit.
- [ ] Lengkapi peran Admin dan Superadmin dengan matriks permission yang lebih rinci bila organisasi membutuhkannya; saat ini role dan wilayah sudah ditegakkan di API.
- [ ] Tingkatkan audit menjadi deteksi anomali operasional: korelasi IP/perangkat, ambang akses massal, alert, retensi, arsip tak dapat diubah, dan tinjauan berkala. Saat ini penanda berbasis penolakan role/wilayah dan lockout.
- [ ] Produksi: server PostgreSQL terpisah dengan SCRAM/TLS, role minimum, backup serta uji pemulihan; HTTPS, secret manager, WAF/CDN, rate limiter bersama (Redis/edge), logging/monitoring, serta review konfigurasi proxy. PostgreSQL lokal saat ini memakai aturan localhost `trust` bawaan instalasi.
- [ ] Tambahkan pengujian keamanan dan otorisasi otomatis per endpoint, pengujian CSRF, sesi idle, forced password change, serta uji penetrasi sebelum rilis internet.

## Tagihan, pembayaran, dan aplikasi pelanggan

- [ ] Dapatkan akses resmi inquiry tagihan PDAM/PAM JAYA dan payment gateway. Implementasikan sandbox, callback, idempotensi, rekonsiliasi, tanda terima otomatis, serta penanganan nominal resmi dari provider. Tidak ada unggah bukti transfer manual.
- [ ] Buat halaman tagihan/transaksi/rekonsiliasi di dashboard setelah integrasi provider tersedia.
- [ ] Bangun aplikasi pelanggan Flutter untuk Android/iOS setelah API pelanggan siap: OTP email, pemakaian harian, tagihan, pembayaran, profil, reset password, dan panduan pelanggan.
- [ ] Selesaikan pengujian e2e dashboard pada desktop/tablet/ponsel, aksesibilitas, pipeline staging/produksi, dan prototipe Penpot.

Pembacaan per menit belum masuk target MVP.
