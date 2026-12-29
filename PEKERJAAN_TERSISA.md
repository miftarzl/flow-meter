# Pekerjaan tersisa

Daftar ini berisi pekerjaan yang belum selesai. Item yang sudah terimplementasi dan diuji dihapus dari daftar.

## Dashboard dan data

- [ ] Ganti data dummy dengan ingest pembacaan nyata dari perangkat. Dapatkan kontrak teknis vendor: endpoint atau LNS, autentikasi, contoh payload, Gateway EUI/Device EUI, alur LoRaWAN serta LTE/SIM, timestamp, suhu, RSSI/SNR, retry, batas laju, serta kemampuan mengirim dua pembacaan sekitar 02.00 dan 06.00 WIB dari penghitung kumulatif yang sebanding. Konfirmasi dampak dua uplink per hari pada baterai dan toleransi jadwal.
- [ ] Implementasikan adapter ingest dua slot (02.00/06.00), idempotensi, validasi payload, retry, status sinkronisasi per slot, alarm aktual, dan konfigurasi kredensial hanya di server/secret manager. Simpan waktu aktual dan pembacaan mentah; turunkan pemakaian 02.00–06.00 serta total harian 06.00–06.00 hanya jika pasangan datanya valid.
- [ ] Tambahkan data gateway nyata per wilayah, pemetaan banyak gateway ke satu wilayah, serta dukungan modem LTE gateway dan meter LTE langsung setelah spesifikasi perangkat terkonfirmasi. Saat ini hanya skema, metadata, CRUD, dan draft konfigurasi.
- [ ] Hubungkan alarm ke ingest perangkat nyata; tambahkan deduplikasi per kejadian, ambang yang dapat diatur, alarm sinyal/data terlambat, serta pengiriman notifikasi Admin di luar dashboard. Daftar/detail, filter, catatan, acknowledge, resolve, dan badge alarm di dashboard sudah tersedia dengan data demo.
- [ ] Uji konsep indikasi pemakaian air tinggi pada data kumulatif nyata dalam mode diam-diam: turunkan liter harian dan interval 02.00–06.00 secara terpisah, tandai hari estimasi, tahan evaluasi saat data terputus >3 hari, hitung median historis dan aturan A/B harian, lalu kalibrasi aturan khusus dini hari dari data lapangan. Ukur salah alarm dan sepakati ambang dengan operator. Skrip contoh `leak_alert.py` baru menghitung data harian; sebelum dipakai, tambahkan pasangan 02.00/06.00, perbaiki dua pesan pada satu indikasi saat naik tingkat, pembukaan ulang setelah batas 30 hari, pembacaan terakhir yang tertunda/tidak valid, validasi urutan/duplikasi tanggal, dan ambang volume per jenis meter. Spesifikasi ada di PRD bagian 6.3; belum menjadi alarm produksi.
- [ ] Setelah pilot disetujui, bangun daftar indikasi pemakaian tinggi untuk Admin per wilayah beserta jawaban pelanggan, tindak lanjut, audit, dan pemberitahuan pelanggan satu kali per indikasi. Tegaskan aturan belajar ulang dan jeda sesudah indikasi 30 hari sebelum pengiriman pesan diaktifkan.
- [ ] Perluas laporan yang sudah tersedia dengan filter pelanggan, suhu, RSSI, grafik ringkasan, dan kebutuhan ekspor tambahan. Laporan harian/bulanan, filter wilayah/meter/tanggal/status, status data hilang, serta CSV sudah tersedia.
- [ ] Tampilkan dua slot pembacaan, waktu aktual, dan grafik pemakaian 02.00–06.00 di detail meter/dashboard setelah ingest nyata tersedia. Beri status data hilang per slot dan pisahkan grafik dini hari dari total harian. Tampilan saat ini memakai data demo harian.
- [ ] Tambahkan pagination, sorting server-side, indeks sesuai query produksi, serta indikator data hilang dan waktu pembacaan pada semua grafik.
- [ ] Buat panduan web terpisah untuk Admin/Superadmin dan panduan aplikasi pelanggan sesuai PRD.

## Akun, keamanan, dan audit

- [ ] Selesaikan alur lupa sandi pelanggan tanpa password lama dan layar aplikasi pelanggan. API OTP email untuk login/verifikasi, undangan Admin, reset password sementara, pencabutan sesi, serta wajib ganti password sudah ada. Login OTP staf wajib pada produksi; akun demo lokal masih dapat login tanpa OTP.
- [ ] Tambahkan antrean email dan mekanisme retry/outbox untuk kegagalan SMTP; pengiriman saat ini langsung melalui SMTP. Uji pengiriman dan keterbacaan di klien email utama sebelum produksi.
- [ ] Tambahkan impor batch pelanggan/meter dengan validasi, preview, transaksi, dan audit.
- [ ] Lengkapi peran Admin dan Superadmin dengan matriks permission yang lebih rinci bila organisasi membutuhkannya; saat ini role dan wilayah sudah ditegakkan di API.
- [ ] Tingkatkan audit menjadi deteksi anomali operasional: korelasi IP/perangkat, ambang akses massal, alert, retensi, arsip tak dapat diubah, dan tinjauan berkala. Saat ini penanda berbasis penolakan role/wilayah dan lockout.
- [ ] Produksi: server PostgreSQL terpisah dengan SCRAM/TLS, role minimum, backup serta uji pemulihan; HTTPS, secret manager, WAF/CDN, rate limiter bersama (Redis/edge), logging/monitoring, serta review konfigurasi proxy. PostgreSQL lokal saat ini memakai aturan localhost `trust` bawaan instalasi.
- [ ] Tambahkan pengujian keamanan dan otorisasi otomatis per endpoint, pengujian CSRF, sesi idle, forced password change, serta uji penetrasi sebelum rilis internet.

## Tagihan, pembayaran, dan aplikasi pelanggan

- [ ] Hubungkan tiket layanan pelanggan ke aplikasi pelanggan agar pelanggan dapat mengirim aduan dan membaca jawaban; saat ini tiket dibuat petugas dashboard. Tambahkan notifikasi email/push untuk tiket baru, penugasan, jawaban, dan tiket melewati SLA.
- [ ] Tetapkan SLA resmi PDAM per kategori/prioritas, hari kerja, hari libur, dan eskalasi. Rekap performa per CS untuk 7/30/90 hari sudah tersedia; waktu respons dan penyelesaian masih dihitung kalender berdasarkan konfigurasi demo 4/24/48 jam.
- [ ] Jika akan memakai sistem ticketing yang sudah ada, sepakati API, pemetaan status, identitas tiket, dan sinkronisasi dua arah sebelum integrasi.

- [ ] Dapatkan akses resmi inquiry tagihan PDAM/PAM JAYA dan payment gateway. Implementasikan sandbox, callback, idempotensi, rekonsiliasi, tanda terima otomatis, serta penanganan nominal resmi dari provider. Tidak ada unggah bukti transfer manual.
- [ ] Buat halaman tagihan/transaksi/rekonsiliasi di dashboard setelah integrasi provider tersedia.
- [ ] Bangun aplikasi pelanggan Flutter untuk Android/iOS setelah API pelanggan siap: OTP email, pemakaian harian, tagihan, pembayaran, profil, reset password, dan panduan pelanggan.
- [ ] Selesaikan pengujian e2e dashboard pada desktop/tablet/ponsel, aksesibilitas, pipeline staging/produksi, dan prototipe Penpot.

Pembacaan per menit belum masuk target MVP.
