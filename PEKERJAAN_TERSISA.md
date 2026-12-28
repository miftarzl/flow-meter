# Pekerjaan tersisa

Daftar ini hanya berisi pekerjaan yang belum selesai. Hapus butir ketika implementasi dan pemeriksaannya selesai.

## Sebelum data produksi

- [ ] Peroleh kontrak teknis Comcore (endpoint/API atau akses LNS, autentikasi, payload contoh, kepemilikan RSSI/SNR, format suhu, volume, timestamp, retry, dan batas laju).
- [ ] Implementasikan adapter ingest Comcore di NestJS, mapping Gateway EUI dan Device EUI, idempotency, retry, validasi payload, dan jadwal pembacaan harian.
- [ ] Siapkan Supabase PostgreSQL: skema pelanggan, meter, gateway, telemetri harian, alarm, akun, role, audit; migrasi Prisma dan kebijakan backup.
- [ ] Simpan konfigurasi koneksi di server dengan secret manager, kontrol Superadmin, uji koneksi yang aman, audit log, dan status sinkronisasi nyata. Ganti draft browser setelah server siap.
- [ ] Ganti dataset demo pada dashboard dengan data API Supabase dan nyatakan waktu, sumber, cakupan sampel serta keadaan data hilang secara konsisten.

## Fitur dashboard Admin dan Superadmin

- [ ] Ganti akses demo dengan login Admin/Superadmin sungguhan: email, password, OTP email, status terkunci setelah 3 kegagalan/15 menit, lupa sandi, perlindungan API, dan pengelolaan sesi server.
- [ ] Halaman onboarding akun baru: verifikasi email dan wajib ganti password sebelum masuk dashboard.
- [ ] Lanjutkan halaman pelanggan dengan operasi produksi: tambah, edit, nonaktifkan, kaitkan meter, import batch, dan pembaruan status verifikasi yang dilindungi role serta audit log.
- [ ] Alur reset password pelanggan oleh Admin: tentukan password sementara, konfirmasi, tampilkan sekali, cabut sesi, wajib ganti saat login, dan audit log.
- [ ] Halaman permintaan hapus oleh Admin: alasan wajib, riwayat status, persetujuan/penolakan oleh Superadmin, retensi data, notifikasi dan audit log.
- [ ] Halaman Superadmin untuk daftar/tambah/edit/nonaktifkan Admin, reset password Admin, definisi role/permission, dan cakupan wilayah.
- [ ] Halaman alarm operasional nyata: daftar/detail, acknowledgement, resolve, catatan, notifikasi, deduplikasi, serta pengaturan ambang baterai/sinyal/data terlambat.
- [ ] Halaman laporan harian/bulanan dan ekspor dengan filter wilayah, pelanggan, meter, waktu, status pembacaan, suhu, dan RSSI.
- [ ] Halaman tagihan/transaksi/rekonsiliasi dan detail pembayaran; nilai resmi hanya dari inquiry provider yang berwenang.
- [ ] Hubungkan situs panduan web terpisah: Admin melihat panduan Admin dan aplikasi pelanggan; Superadmin juga melihat panduan Superadmin.

## Integrasi dan rilis

- [ ] Dapatkan akses resmi inquiry/tagihan dan payment gateway PDAM/PAM JAYA; implementasikan sandbox, callback, idempotency, rekonsiliasi, dan receipt otomatis.
- [ ] Tambahkan rate limit, WAF/CDN, load balancer, pengelolaan secrets, logging/monitoring, health checks, dan pengujian keamanan sebelum produksi.
- [ ] Lengkapi pengujian API, e2e dashboard, browser desktop/tablet/ponsel, aksesibilitas, serta pipeline deploy staging/produksi.
- [ ] Bangun aplikasi pelanggan Flutter setelah dashboard admin dan integrasi data siap; termasuk OTP email, pemakaian, tagihan, pembayaran, profil, dan panduan pelanggan.
- [ ] Finalisasi prototype interaktif Penpot beserta alur tiap role setelah halaman implementasi tervalidasi.
