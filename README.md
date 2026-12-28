# AQUA / FLOW

Dashboard web untuk Admin dan Superadmin. Frontend Next.js dan API NestJS dipisah; data demo disimpan langsung di PostgreSQL. Aplikasi pelanggan dan koneksi perangkat produksi belum diaktifkan.

## Lokasi dan menjalankan proyek

- Proyek: `D:\flow meter`
- PostgreSQL lokal: `C:\Program Files\PostgreSQL\17\bin\psql.exe`, port 5433
- pgAdmin 4: `C:\Program Files\PostgreSQL\17\pgAdmin 4\runtime\pgAdmin4.exe`
- Database demo: `aqua_flow_dev`, role aplikasi: `aqua_flow_dev_app`
- Konfigurasi API lokal: `apps/api/.env` (diabaikan Git); contoh: `apps/api/.env.example`

Di pgAdmin, tambahkan atau refresh server PostgreSQL dengan host `127.0.0.1`, port `5433`, database `aqua_flow_dev`. Skema aplikasi terdapat di `apps/api/db/001_init.sql` sampai `004_connectivity.sql`.

Persyaratan: Node.js 22+, npm, PostgreSQL 17. Untuk database baru, jalankan migrasi berurutan, lalu seed demo:

```powershell
npm install
psql -h 127.0.0.1 -p 5433 -U aqua_flow_dev_app -d aqua_flow_dev -v ON_ERROR_STOP=1 -f apps/api/db/001_init.sql
psql -h 127.0.0.1 -p 5433 -U aqua_flow_dev_app -d aqua_flow_dev -v ON_ERROR_STOP=1 -f apps/api/db/002_security.sql
psql -h 127.0.0.1 -p 5433 -U aqua_flow_dev_app -d aqua_flow_dev -v ON_ERROR_STOP=1 -f apps/api/db/003_audit.sql
psql -h 127.0.0.1 -p 5433 -U aqua_flow_dev_app -d aqua_flow_dev -v ON_ERROR_STOP=1 -f apps/api/db/004_connectivity.sql
npm run seed -w @aqua-flow/api
npm run dev:api
```

Terminal lain:

```powershell
npm run dev:web
```

Buka `http://localhost:3000`. API lokal hanya mendengarkan `127.0.0.1:4000`; frontend meneruskan `/api/v1` ke API. Data perangkat saat ini adalah dummy. Akun dummy lokal tersedia di layar login; jangan gunakan akun atau password dummy pada server yang terbuka ke internet.

## Hak akses dan keamanan saat ini

Admin memiliki wilayah penugasan wajib. Data pelanggan, meter, gateway, grafik, dan ringkasan disaring di API menurut wilayah. Superadmin mengakses semua wilayah, mengelola akun Admin, menyetujui permintaan hapus, serta meninjau audit aktivitas. Penolakan izin dan akses lintas wilayah ditandai **Perlu tinjau** di audit log; keputusan tinjauan disimpan dengan catatan. Daftar pelanggan, meter, gateway, alarm, serta audit memiliki pencarian dan filter.

Satu wilayah dapat memiliki banyak gateway. Model data mendukung LoRaWAN ke gateway dengan backhaul Ethernet atau LTE/SIM, serta meter LTE langsung. Data SIM yang tampil hanya empat digit terakhir ICCID; koneksi LTE nyata belum aktif.

Sesi web menggunakan token acak yang hanya disimpan sebagai hash di PostgreSQL. Browser menerima cookie `HttpOnly`, `SameSite=Strict`, dan `Secure` pada HTTPS produksi. Token tidak muncul di URL, JSON login, `localStorage`, atau `sessionStorage`. Setelah 30 menit tanpa aktivitas pengguna, sesi ditolak oleh server; logout mencabut sesi. Sesi juga memiliki batas absolut 8 jam. Tiga kegagalan password mengunci akun 15 menit; endpoint login memiliki batas laju per IP sebagai lapisan tambahan. Reset password Admin oleh Superadmin mencabut semua sesi Admin tersebut dan mewajibkan ganti password sementara saat login berikutnya.

Endpoint data lama yang tidak membutuhkan login telah dihapus. Semua operasi tulis membutuhkan header AJAX dan pemeriksaan Origin. API menolak akses tanpa cookie yang sah. Pembatasan wilayah dan validasi relasi pelanggan-meter berada di backend. Detail desain keamanan dan batas implementasi ada di [SECURITY.md](SECURITY.md).

Instalasi PostgreSQL lokal saat ini menggunakan aturan `trust` di `pg_hba.conf` untuk localhost yang sudah ada sebelum proyek ini. Ini hanya cocok untuk pengembangan pada mesin pribadi. Untuk staging/produksi gunakan server PostgreSQL terpisah, autentikasi SCRAM, TLS, role dengan izin minimum, backup, dan secret manager. Jangan membuka port database ke internet.

## Integrasi perangkat

Halaman **Integrasi perangkat** berada di `/integrations/meter`. Nama vendor perangkat tidak dipakai sebagai identitas produk maupun URL. Konfigurasi yang tersimpan sekarang hanya draft nonrahasia di browser; jangan masukkan API key atau token. Koneksi produksi membutuhkan spesifikasi resmi vendor: endpoint atau akses network server, autentikasi, payload contoh, Gateway EUI/Device EUI, RSSI/SNR, suhu, waktu, batas laju, dan retry. Adapter kelak berjalan di backend.

Lihat [PRD](PRD_Flow_Meter_Monitoring.md) dan [pekerjaan tersisa](PEKERJAAN_TERSISA.md).
