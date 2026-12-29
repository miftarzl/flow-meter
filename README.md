# AQUA / FLOW

Dashboard web untuk Admin dan Superadmin. Frontend Next.js dan API NestJS dipisah; data demo disimpan langsung di PostgreSQL. API autentikasi pelanggan tersedia, sedangkan aplikasi pelanggan dan koneksi perangkat produksi belum diaktifkan.

## Lokasi dan menjalankan proyek

- Proyek: `D:\flow meter`
- PostgreSQL lokal: `C:\Program Files\PostgreSQL\17\bin\psql.exe`, port 5433
- pgAdmin 4: `C:\Program Files\PostgreSQL\17\pgAdmin 4\runtime\pgAdmin4.exe`
- Database demo: `aqua_flow_dev`, role aplikasi: `aqua_flow_dev_app`
- Konfigurasi API lokal: `apps/api/.env` (diabaikan Git); contoh: `apps/api/.env.example`

Di pgAdmin, tambahkan atau refresh server PostgreSQL dengan host `127.0.0.1`, port `5433`, database `aqua_flow_dev`. Skema aplikasi terdapat di `apps/api/db/001_init.sql` sampai `008_meter_samples.sql`.

Persyaratan: Node.js 22+, npm, PostgreSQL 17. Untuk database baru, jalankan migrasi berurutan, lalu seed demo:

```powershell
npm install
psql -h 127.0.0.1 -p 5433 -U aqua_flow_dev_app -d aqua_flow_dev -v ON_ERROR_STOP=1 -f apps/api/db/001_init.sql
psql -h 127.0.0.1 -p 5433 -U aqua_flow_dev_app -d aqua_flow_dev -v ON_ERROR_STOP=1 -f apps/api/db/002_security.sql
psql -h 127.0.0.1 -p 5433 -U aqua_flow_dev_app -d aqua_flow_dev -v ON_ERROR_STOP=1 -f apps/api/db/003_audit.sql
psql -h 127.0.0.1 -p 5433 -U aqua_flow_dev_app -d aqua_flow_dev -v ON_ERROR_STOP=1 -f apps/api/db/004_connectivity.sql
psql -h 127.0.0.1 -p 5433 -U aqua_flow_dev_app -d aqua_flow_dev -v ON_ERROR_STOP=1 -f apps/api/db/005_operations.sql
psql -h 127.0.0.1 -p 5433 -U aqua_flow_dev_app -d aqua_flow_dev -v ON_ERROR_STOP=1 -f apps/api/db/006_customer_service.sql
psql -h 127.0.0.1 -p 5433 -U aqua_flow_dev_app -d aqua_flow_dev -v ON_ERROR_STOP=1 -f apps/api/db/007_service_sla.sql
psql -h 127.0.0.1 -p 5433 -U aqua_flow_dev_app -d aqua_flow_dev -v ON_ERROR_STOP=1 -f apps/api/db/008_meter_samples.sql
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

Di sidebar Superadmin tersedia [Kelola Admin](http://localhost:3000/manage/admins), [Persetujuan hapus](http://localhost:3000/manage/approvals), dan [Audit aktivitas](http://localhost:3000/manage/audit). Superadmin dapat membuat, mengubah, menonaktifkan, dan mengaktifkan kembali akun Admin; penonaktifan mencabut sesinya dan mempertahankan riwayat audit. Admin mengajukan penghapusan pelanggan dengan alasan, lalu Superadmin memutuskan di halaman persetujuan.

Di [Kelola data](http://localhost:3000/manage), form tambah/edit pelanggan menyediakan pencarian ID meter. Pilihan hanya menampilkan meter aktif yang belum dipakai di wilayah terpilih, ditambah meter pelanggan yang sedang diedit. Jika belum ada meter, daftarkan dulu di tab Meter; pelanggan tetap dapat dibuat tanpa meter. API memvalidasi kaitan meter dan pelanggan dalam transaksi PostgreSQL.

[Alarm](http://localhost:3000/alarms) memiliki filter, detail, catatan tindakan, dan alur akui/selesai dengan audit. [Laporan](http://localhost:3000/reports) menyediakan pembacaan harian/bulanan, filter tanggal/wilayah/meter/status, penanda data yang belum diterima, serta ekspor CSV. Angka saat ini berasal dari seed demo; notifikasi luar dashboard dan ingest perangkat nyata masih dalam pekerjaan tersisa. [Detail meter](http://localhost:3000/meters/FM-20481) menampilkan pembacaan kumulatif contoh 02.00/06.00, pemakaian interval dini hari, total harian dari pasangan 06.00 berturutan, dan evaluasi pola read-only khusus Admin. API `GET /api/v1/admin/meters/:id/intervals` menerapkan cakupan wilayah, menampilkan nilai kosong jika pasangan tidak lengkap, serta menghitung status **Mempelajari pola / Dijeda / Normal / Perlu tinjau** dari aturan harian A/B. Dengan tujuh hari demo, status masih Mempelajari pola; minimal 42 hari diperlukan. Evaluasi ini tidak membuat alarm atau mengirim pesan pelanggan. Halaman integrasi menyediakan draft dua jadwal; data perangkat nyata dan deteksi kebocoran otomatis belum terhubung. Uji logika dengan `npx tsx --test apps/api/src/usage-pattern.test.ts`.

[Layanan pelanggan](http://localhost:3000/service) menyediakan daftar tiket aduan, pencarian, filter, penugasan CS, catatan internal/jawaban pelanggan, alur status, riwayat, indikator SLA, dan rekap kinerja per CS untuk 7/30/90 hari. Role CS hanya bisa membuka modul ini di wilayah tugasnya dan hanya melihat kinerjanya sendiri. Superadmin dapat membuat akun CS dari Kelola Admin; akun demo lokal `cs@demo.local` menggunakan password `CsDemo!2026`. SLA demo dihitung kalender: respons pertama 4 jam, penyelesaian 24 jam untuk prioritas tinggi dan 48 jam untuk normal. Nama CS, waktu penugasan, aktor respons pertama, aktor penyelesaian, tenggat, dan waktu selesai dicatat agar pengalihan tiket tidak mengaburkan atribusi. Pengiriman jawaban/notifikasi ke aplikasi pelanggan serta aturan hari kerja belum tersedia.

Admin dapat mengirim undangan dan mengatur password sementara pelanggan dari halaman Kelola data. Pelanggan melakukan verifikasi email memakai OTP, lalu wajib mengganti password. Reset oleh Admin mencabut sesi lama dan kembali mewajibkan ganti password. Email hanya memuat undangan atau pemberitahuan perubahan akses; password sementara diberikan Admin lewat kanal yang aman. Tinjau pratinjau [OTP](docs/email-preview.html), [undangan](docs/email-invite-preview.html), dan [reset](docs/email-reset-preview.html). Perbarui ketiganya dengan `npx tsx --tsconfig apps/api/tsconfig.json scripts/generate-email-preview.ts`.

Konfigurasi SMTP lokal berada di `apps/api/.env`, diabaikan oleh Git. `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_FROM`, dan `OTP_PEPPER` wajib diisi agar OTP berfungsi. `MAIL_MODE=dev` hanya untuk uji lokal dan tidak mengirim email; mode ini ditolak di produksi. SMTP lokal saat ini memakai konfigurasi yang diverifikasi dari proyek ticketing, tanpa menyalin kredensial ke repositori. Login staf produksi selalu meminta OTP email; `STAFF_OTP_REQUIRED=true` dapat mengaktifkannya di lokal.

Satu wilayah dapat memiliki banyak gateway. Model data mendukung LoRaWAN ke gateway dengan backhaul Ethernet atau LTE/SIM, serta meter LTE langsung. Data SIM yang tampil hanya empat digit terakhir ICCID; koneksi LTE nyata belum aktif.

Sesi web menggunakan token acak yang hanya disimpan sebagai hash di PostgreSQL. Browser menerima cookie `HttpOnly`, `SameSite=Strict`, dan `Secure` pada HTTPS produksi. Token tidak muncul di URL, JSON login, `localStorage`, atau `sessionStorage`. Setelah 30 menit tanpa aktivitas pengguna, sesi ditolak oleh server; logout mencabut sesi. Sesi juga memiliki batas absolut 8 jam. Tiga kegagalan password mengunci akun 15 menit; endpoint login memiliki batas laju per IP sebagai lapisan tambahan. Reset password Admin oleh Superadmin mencabut semua sesi Admin tersebut dan mewajibkan ganti password sementara saat login berikutnya.

Endpoint data lama yang tidak membutuhkan login telah dihapus. Semua operasi tulis membutuhkan header AJAX dan pemeriksaan Origin. API menolak akses tanpa cookie yang sah. Pembatasan wilayah dan validasi relasi pelanggan-meter berada di backend. Detail desain keamanan dan batas implementasi ada di [SECURITY.md](SECURITY.md).

Instalasi PostgreSQL lokal saat ini menggunakan aturan `trust` di `pg_hba.conf` untuk localhost yang sudah ada sebelum proyek ini. Ini hanya cocok untuk pengembangan pada mesin pribadi. Untuk staging/produksi gunakan server PostgreSQL terpisah, autentikasi SCRAM, TLS, role dengan izin minimum, backup, dan secret manager. Jangan membuka port database ke internet.

## Integrasi perangkat

Halaman **Integrasi perangkat** berada di `/integrations/meter`. Nama vendor perangkat tidak dipakai sebagai identitas produk maupun URL. Konfigurasi yang tersimpan sekarang hanya draft nonrahasia di browser; jangan masukkan API key atau token. Koneksi produksi membutuhkan spesifikasi resmi vendor: endpoint atau akses network server, autentikasi, payload contoh, Gateway EUI/Device EUI, RSSI/SNR, suhu, waktu, batas laju, dan retry. Adapter kelak berjalan di backend.

Lihat [PRD](PRD_Flow_Meter_Monitoring.md) dan [pekerjaan tersisa](PEKERJAAN_TERSISA.md).
