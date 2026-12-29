# Product Requirements Document
## Aplikasi Monitoring Flow Meter dan Pembayaran PDAM

**Status:** Draft v1.0  
**Platform:** Mobile User App dan Responsive Web Admin Dashboard  
**Target pengguna:** Pelanggan PDAM, Admin Operasional, Superadmin

**Referensi UX:** Struktur navigasi dan pola dashboard mengacu secara konseptual pada user manual serta contoh dashboard Comcore yang diberikan. Produk tidak harus menyalin tampilan atau istilahnya secara persis.

## 1. Ringkasan Produk

Aplikasi ini menyediakan pemantauan pemakaian air dari flow meter secara harian, akses pembayaran tagihan PDAM, serta dashboard operasional untuk memantau kondisi perangkat dan pelanggan. Rencana perangkat mengirim dua pembacaan per hari: sekitar pukul 02.00 WIB dan 06.00 WIB. Jika keduanya berisi angka total meter kumulatif yang sama, selisih 02.00–06.00 menunjukkan pemakaian pada interval dini hari, sedangkan selisih 06.00–06.00 berikutnya menunjukkan total harian. Format payload perlu dikonfirmasi dengan vendor. Sistem juga memantau level baterai perangkat dan mengirim alarm kepada admin ketika baterai berada di bawah ambang batas.

## 2. Tujuan dan Sasaran

- Memberikan pelanggan visibilitas pemakaian air harian.
- Memudahkan pembayaran tagihan PDAM dari mobile app.
- Memusatkan pemantauan flow meter, baterai, status perangkat, dan alarm pada dashboard admin.
- Menyediakan autentikasi OTP yang aman untuk login dan perubahan password.
- Mengurangi keterlambatan penanganan perangkat dengan notifikasi baterai rendah.

## 3. Ruang Lingkup MVP

### Termasuk

- Mobile app pelanggan.
- Responsive web dashboard admin yang optimal untuk desktop, tablet, dan mobile browser.
- Login menggunakan OTP.
- Reset password menggunakan OTP email, old password, new password, dan confirmation password.
- Grafik dan ringkasan flow harian.
- Pembayaran tagihan PDAM.
- Monitoring baterai dan status perangkat.
- Alarm baterai rendah ke admin.
- Role Superadmin dan Admin.
- Pembuatan serta pengelolaan role Admin oleh Superadmin.
- Audit log untuk aktivitas penting.
- Tautan panduan dari dashboard Admin ke situs web panduan mandiri berisi panduan Admin dan aplikasi pelanggan.
- Tautan panduan dari mobile app pelanggan ke bagian pelanggan pada situs web panduan mandiri; pelanggan tidak dapat melihat panduan Admin.

### Di luar MVP, untuk roadmap berikutnya

- Data flow real-time per menit. Fitur ini ditunda setelah MVP dan akan dipertimbangkan pada fase pengembangan berikutnya.
- Prediksi kebocoran berbasis machine learning.
- Indikasi pemakaian air tinggi yang menetap berdasarkan aturan pada bagian 6.3; aktif untuk pelanggan hanya sesudah uji diam-diam dengan data lapangan.
- Integrasi multi-provider pembayaran sebelum provider dipilih.
- Dukungan multi-kota/PDAM sebelum struktur tarif dan wilayah ditentukan.

### Batasan MVP terkait frekuensi data

- Rencana MVP menerima dua pembacaan terjadwal per hari, sekitar 02.00 dan 06.00 WIB. Toleransi keterlambatan dan jam aktual mengikuti konfigurasi perangkat/kontrak vendor. Keberhasilan satu kiriman tidak boleh menutupi kiriman lain yang hilang.
- Jika payload adalah angka kumulatif yang sebanding, ringkasan harian dihitung dari dua pembacaan 06.00 berturutan. Pemakaian dini hari dihitung dari 02.00 sampai 06.00 pada tanggal yang sama. Jika salah satu titik tidak tersedia, interval tersebut ditandai belum dapat dihitung, bukan bernilai 0.
- Sistem wajib menampilkan timestamp pembaruan terakhir agar user dan admin mengetahui kesegaran data.
- Arsitektur ingestion tetap disiapkan agar pada fase berikutnya dapat mendukung data real-time per menit tanpa mengubah modul mobile secara besar-besaran.
- Tidak ada klaim atau label “real-time” pada UI MVP.

## 4. Role dan Hak Akses

| Role | Hak akses utama |
|---|---|
| User/Pelanggan | Melihat flow dan histori, melihat tagihan, membayar PDAM, melihat profil, reset password |
| Customer Service (CS) | Mengelola aduan pelanggan sesuai wilayah tugas, menjawab dan meneruskan tiket, memantau SLA; tidak mengubah meter, pembayaran, atau akun staf. |
| Admin | Melihat seluruh data pelanggan/perangkat sesuai cakupan, memantau flow dan baterai, menerima/menangani alarm, melihat pembayaran, serta CRUD data User/Pelanggan. Admin tidak dapat CRUD akun Admin atau Superadmin. |
| Superadmin | Seluruh hak Admin, CRUD akun Admin dan User/Pelanggan, mengelola role/permission, cakupan wilayah, konfigurasi ambang alarm, dan audit log. |

### Matriks akses manajemen akun

| Aksi | Superadmin | Admin |
|---|---:|---:|
| Create Admin | Ya | Tidak |
| Read Admin | Ya | Tidak, kecuali data terbatas bila diperlukan operasional |
| Update Admin | Ya | Tidak |
| Delete Admin | Dengan approval policy internal/audit log | Tidak |
| Create User | Ya | Ya |
| Read User | Ya | Ya, sesuai scope wilayah/perangkat |
| Update User | Ya | Ya, sesuai scope wilayah/perangkat |
| Delete User | Ya, setelah validasi alasan dan audit log | Mengajukan permintaan, tidak dapat menghapus langsung |

## 5. User Stories Prioritas

- Sebagai pelanggan, saya ingin melihat pemakaian air hari ini dan histori agar dapat memahami penggunaan air.
- Sebagai pelanggan, saya ingin membayar tagihan PDAM dari aplikasi agar tidak perlu berpindah kanal.
- Sebagai pelanggan, saya ingin login dengan OTP agar akses akun aman dan praktis.
- Sebagai pelanggan, saya ingin mengubah password setelah verifikasi OTP email agar akun tetap terlindungi.
- Sebagai admin, saya ingin melihat perangkat dengan baterai rendah agar dapat menindaklanjuti penggantian atau pengecekan.
- Sebagai admin, saya ingin menerima alarm dan mengubah statusnya menjadi acknowledged/resolved agar tindak lanjut dapat dilacak.
- Sebagai superadmin, saya ingin membuat admin dan mengatur permission agar akses sesuai tanggung jawab.
- Sebagai admin, saya ingin membuat akun user dari data pelanggan agar user tidak perlu registrasi sendiri.
- Sebagai user baru, saya wajib memverifikasi email dan mengganti password saat login pertama.

## 6. Kebutuhan Fungsional

### 6.1 Mobile App User

1. **Registrasi dan login**
   - Akun user dibuat oleh Admin dari menu Customer/User Management; tidak ada registrasi mandiri pada MVP.
   - Admin memasukkan nama, nomor pelanggan, email, nomor handphone, alamat/wilayah, dan meter yang terhubung.
   - Saat mengaitkan meter, Admin mengetik ID meter dan memilih hasil yang muncul di bawah kolom. Hasil dibatasi pada meter aktif, belum terpasang ke pelanggan lain, dan berada di wilayah pelanggan. Meter milik pelanggan yang sedang diedit tetap muncul.
   - Bila tidak ada hasil, sistem menjelaskan bahwa meter belum terdaftar atau tidak tersedia di wilayah tersebut; Admin mendaftarkan meter lebih dulu. Pelanggan boleh dibuat tanpa meter dan dihubungkan kemudian.
   - API wajib memvalidasi kembali ID dan wilayah meter. Pembuatan atau perubahan pelanggan beserta kaitan meter disimpan dalam satu transaksi; benturan pemakaian meter ditolak. Perubahan kaitan dan aktornya masuk audit log.
   - Sistem mengirim undangan atau credential awal ke email user.
   - Pada login pertama, user wajib memverifikasi email menggunakan OTP yang dikirim ke email terdaftar.
   - Setelah email terverifikasi, sistem langsung memaksa user masuk ke Change Password.
   - User harus mengganti password sementara sebelum dapat mengakses beranda.
   - OTP memiliki masa berlaku, batas percobaan, dan cooldown pengiriman ulang.

2. **Beranda**
   - Menampilkan flow hari berjalan, tanggal/waktu pembaruan terakhir, total pemakaian periode berjalan, dan status perangkat.
   - Menampilkan status tagihan dan shortcut pembayaran.

3. **Monitoring flow**
   - Grafik flow harian.
   - Histori minimal per hari dan filter periode.
   - State khusus jika data belum diperbarui, gagal dibaca, atau perangkat offline.
   - Menampilkan satuan flow yang konsisten dan dikonfigurasi oleh sistem.

4. **Pembayaran PDAM**
   - Sumber tagihan utama adalah inquiry resmi PAM JAYA/payment aggregator yang berwenang, dicari dengan nomor pelanggan yang dibuat Admin dan diverifikasi kecocokannya dengan nama pelanggan.
   - Sistem tidak menghitung tagihan resmi dari grafik flow meter. Flow meter hanya memberi pemantauan pemakaian harian; nilai invoice, golongan, periode, denda, biaya administrasi, dan total bayar berasal dari provider penagihan resmi.
   - Detail pra-bayar menampilkan nama tersamarkan, nomor pelanggan tersamarkan, ID tagihan, periode, tanggal jatuh tempo, pokok tagihan, denda (jika ada), biaya kanal (jika ada), total final, waktu inquiry, dan batas waktu nominal berlaku.
   - Sebelum konfirmasi, user wajib mencocokkan nomor pelanggan dan nominal. Nomor penuh hanya ditampilkan pada layar konfirmasi yang aman.
   - Sistem membuat transaksi idempotent dan mengarahkan user ke payment gateway/API pembayaran PDAM. Satu tagihan tidak boleh memiliki dua transaksi aktif yang dapat menimbulkan pembayaran ganda.
   - Pembayaran diproses otomatis oleh provider; user tidak perlu memasukkan bukti transfer atau menunggu verifikasi manual.
   - Status transaksi diperbarui otomatis melalui webhook/callback provider.
   - Menampilkan status pending, berhasil, gagal, atau kedaluwarsa.
   - Setelah provider mengonfirmasi pembayaran berhasil, tagihan otomatis ditandai lunas dan saldo/status pelanggan diperbarui.
   - Riwayat pembayaran dan invoice/receipt digital tersedia di aplikasi.
   - Aplikasi menyimpan snapshot rincian saat transaksi dibuat dan bukti/status final dari provider; data historis tidak berubah bila konfigurasi tarif kemudian berubah.
   - Bila inquiry resmi tidak tersedia atau gagal, tampilkan error bertimestamp dan tombol coba lagi; jangan tampilkan estimasi buatan sebagai nominal resmi dan jangan izinkan bayar dari angka flow meter.
   - Tarif PAM JAYA bersifat bergantung pada kelompok pelanggan, kategori, blok pemakaian, dan ketentuan yang berlaku. Untuk MVP tidak ada tabel tarif yang ditanam manual di frontend. Jika integrasi provider belum memberi breakdown, tampilkan hanya jumlah resmi yang diberikan provider dan beri label “Rincian tarif tersedia di kanal resmi PAM JAYA”.
   - Komponen biaya kanal pembayaran ditampilkan terpisah hanya jika diinformasikan provider sebelum user menyetujui transaksi; jika tidak ada, jangan mengarang biaya.

### 6.1.1 Aturan billing PAM JAYA dan batas sumber data

| Data | Sumber otoritatif | Aturan produk |
|---|---|---|
| Identitas pelanggan, nomor sambungan, kelompok tarif | Master PAM JAYA / provider resmi | Admin mengaitkan akun dengan nomor pelanggan; mismatch nama atau status blokir menghentikan proses dan diarahkan ke bantuan. |
| Periode dan nominal tagihan | Inquiry invoice PAM JAYA/provider resmi | Simpan nominal dan timestamp inquiry; gunakan nominal terbaru yang masih berlaku saat checkout. |
| Tarif per m³, blok progresif, kategori | Ketentuan PAM JAYA yang berlaku dan perhitungan biller | Jangan menghitung ulang secara lokal untuk menentukan nominal bayar. Perubahan tarif ditangani biller dan diverifikasi lewat UAT. |
| Denda, biaya pemeliharaan, biaya lain | Rincian resmi provider | Masing-masing ditampilkan terpisah bila tersedia; jumlahnya harus cocok dengan total resmi. |
| Biaya payment channel | Payment gateway sebelum konfirmasi | Pisahkan dari pokok tagihan; minta persetujuan bila ada biaya. |
| Status lunas | Webhook provider + rekonsiliasi inquiry | Webhook diverifikasi tanda tangan, diproses idempotent, dan status final tidak dapat diturunkan oleh callback terlambat. |

**Keputusan MVP:** integrasi pembayaran produksi bergantung pada akses API/inquiry dan perjanjian provider PAM JAYA/aggregator. Sebelum akses tersedia, hanya sandbox/mock yang boleh dipakai; jangan menampilkan nominal contoh seolah tagihan nyata. Tarif publik PAM JAYA dapat berubah dan berbeda per kelompok, sehingga angka tarif tidak dibakukan dalam PRD aplikasi. Konfigurasi tarif lokal hanya boleh dipakai untuk simulasi berlabel DEMO.

**Rekonsiliasi dan pengecualian:** transaksi `PENDING` tidak boleh dibayar ulang sampai provider menyatakan gagal/kedaluwarsa atau sistem memastikan tidak ada debit. Callback terlambat, duplikat, nominal tidak cocok, inquiry berubah setelah checkout, timeout, dan debit tanpa status sukses masuk antrean rekonsiliasi. Support/Admin hanya dapat melihat status dan meminta sinkronisasi; tidak dapat mengubah status lunas manual. Setiap override provider memerlukan alur koreksi berizin Superadmin, alasan wajib, referensi bukti provider, serta audit trail.

5. **Profil dan reset password**
   - Profil menampilkan data akun dan nomor pelanggan.
   - Alur reset password dari profil: kirim OTP ke email terdaftar, verifikasi OTP, masukkan old password, new password, dan confirm new password.
   - Password baru harus memenuhi kebijakan minimum dan tidak boleh sama dengan password lama.
   - Jika old password salah, perubahan ditolak dan dicatat.

6. **User manual aplikasi**
   - Menu Panduan membuka situs web panduan mandiri pada bagian aplikasi pelanggan, terpisah dari dashboard.
   - Isi, struktur artikel, pencarian, dan kriteria akses mengikuti [PRD Situs Panduan Flow Meter](PRD_Panduan_Web_Flow_Meter.md).

### 6.2 Responsive Web Admin Dashboard

1. **Dashboard overview**
   - Jumlah total user, perangkat aktif/offline, total flow hari ini, perangkat baterai rendah, dan alarm terbuka.
   - Filter wilayah, status perangkat, periode, dan status alarm.

2. **Monitoring perangkat**
   - Daftar perangkat dengan user, lokasi, last sync, flow terakhir, level baterai, dan status koneksi.
   - Detail perangkat menampilkan histori flow, histori baterai, histori sinkronisasi, dan alarm terkait.
   - Setelah integrasi dua slot aktif, detail menampilkan pembacaan 02.00 dan 06.00 beserta waktu aktualnya, grafik pemakaian harian, dan grafik pemakaian 02.00–06.00. Slot yang hilang ditandai jelas; total 02.00–06.00 tidak boleh disamakan dengan total harian.
   - Jika payload perangkat menyertakan suhu air, tampilkan nilai dalam °C beserta waktu pembacaan; jika tidak tersedia, tampilkan “Tidak tersedia”, bukan 0 °C.
   - Jika gateway atau LoRaWAN Network Server menyediakan RSSI dan SNR uplink, tampilkan RSSI dalam dBm dan SNR dalam dB beserta sumber serta waktu paket terakhir. Nilai ini tidak boleh diberi label real-time karena pembacaan MVP terjadwal dua kali sehari.
   - Ringkasan admin memuat tren suhu dan RSSI dari perangkat yang melaporkan variabel tersebut, distribusi baterai, keberhasilan pembacaan per wilayah, volume harian, komposisi alarm, dan daftar prioritas tindakan. Setiap grafik menunjukkan cakupan sampel dan waktu data.

2a. **Konfigurasi integrasi perangkat**
   - Halaman khusus menampilkan status integrasi, pilihan jalur API vendor perangkat atau LoRaWAN Network Server, identitas Gateway EUI dan Device EUI, wilayah, jadwal pembacaan 02.00/06.00 WIB, serta pemetaan field telemetri.
   - Satu wilayah dapat memiliki banyak gateway. Setiap gateway memiliki EUI unik, wilayah, status, jumlah meter terhubung, dan jenis backhaul. Penempatan beberapa gateway dalam satu wilayah ditujukan untuk menjangkau lokasi yang tersebar.
   - Alur yang didukung secara model data: meter LoRaWAN → gateway → server melalui Ethernet atau LTE/SIM; atau meter LTE langsung → server jika perangkat mendukung modem seluler. Meter LTE langsung tidak dipetakan ke gateway.
   - Dashboard hanya menyimpan metadata operator dan empat digit terakhir ICCID untuk identifikasi SIM. Nomor SIM lengkap, PIN, password APN, dan kredensial operator disimpan di sistem rahasia server bila memang diperlukan; jangan dicantumkan di URL atau log.
   - Admin hanya dapat mengelola gateway dan meter dalam wilayahnya. Pemetaan meter-pelanggan-gateway harus memiliki wilayah yang sama; Superadmin dapat memantau seluruhnya.
   - Manual operasional Comcore yang tersedia menjelaskan pengelolaan gateway dan meter di platform, tetapi tidak memuat endpoint, skema autentikasi, format payload, maupun webhook API. Jalur integrasi produksi baru dapat diaktifkan setelah kontrak teknis resmi vendor diperoleh dan diuji.
   - API key/token disimpan hanya di backend secret manager, tidak di browser atau database dalam bentuk plaintext. Perubahan koneksi produksi dibatasi untuk Superadmin dan dicatat dalam audit log.
   - Ingestion menerima identitas meter, timestamp, volume kumulatif/harian sesuai definisi vendor, baterai, suhu bila didukung, dan RSSI/SNR bila tersedia dari gateway/LNS. Simpan kedua pembacaan mentah 02.00/06.00; jangan hanya menyimpan agregat harian. Sistem menangani retry, idempotency, keterlambatan data, zona waktu WIB, dan alarm data hilang per slot jadwal.
   - Jika integrasi belum aktif, UI wajib menandai data simulasi atau belum terhubung secara jelas; tidak boleh menyajikan angka simulasi seolah data lapangan.

3. **Alarm baterai**
   - Alarm dibuat ketika baterai berada di bawah threshold yang dikonfigurasi.
   - Notifikasi dikirim ke admin yang memiliki cakupan perangkat terkait.
   - Status alarm: Open, Acknowledged, Resolved, dan Snoozed.
   - Setiap perubahan status menyimpan actor, waktu, dan catatan.
   - Sistem mencegah alarm duplikat untuk kondisi yang sama dalam periode konfigurasi.

4. **Manajemen admin dan role**
   - Hanya Superadmin yang dapat membuat, menonaktifkan, atau mengatur admin.
   - Permission minimal: view dashboard, view user, view device, manage alarm, view payment, manage admin, configure threshold.
   - Admin dapat dibatasi berdasarkan wilayah atau kelompok perangkat.
   - Superadmin dapat mereset password akun Admin dengan menentukan password sementara dan konfirmasinya. Password sementara hanya ditampilkan satu kali setelah reset, tidak dikirim melalui email, dan tidak dapat dibaca kembali.
   - Reset membatalkan seluruh sesi aktif Admin, mencatat aktor, target, waktu, dan alasan pada audit log, serta mengaktifkan `must_change_password`. Pada login berikutnya Admin wajib mengganti password sementara sebelum mengakses dashboard.

5. **Customer/User Management**
   - Admin dapat membuat akun user baru dan menghubungkan user dengan nomor pelanggan serta flow meter.
   - Admin hanya dapat mencari meter yang belum dipakai dalam wilayah penugasannya. Saat edit, meter pelanggan saat ini tetap dapat dipilih. Melepas atau mengganti meter tercatat dalam audit log.
   - Admin dapat mengirim ulang undangan/verifikasi email, menonaktifkan akun, membuka detail user, dan mereset status first-login.
   - Admin dapat memicu reset password user secara langsung dari halaman detail user.
   - Saat reset, Admin dapat menetapkan password default sementara sesuai kebijakan password sistem.
   - Password default hanya ditampilkan sekali kepada Admin setelah konfirmasi reset dan tidak dapat dilihat kembali.
   - Sistem mengirim notifikasi reset ke email user terdaftar tanpa mengirim password dalam email.
   - Reset password oleh Admin membatalkan sesi aktif user dan mengaktifkan flag `must_change_password`.
   - Pada login berikutnya, User wajib mengganti password default sebelum dapat mengakses aplikasi.
   - Admin dapat melakukan import user secara batch melalui template CSV/XLSX dengan validasi duplikasi.
   - Setiap perubahan data user dan meter tercatat di audit log.

7. **Delete request dan approval**
   - Admin tidak memiliki tombol delete langsung untuk user.
   - Admin mengajukan Delete Request dari detail user dengan wajib mengisi notes/alasan penghapusan.
   - Request menyimpan requester, user target, tanggal pengajuan, alasan, dan data pendukung bila ada.
   - Superadmin menerima notifikasi dan dapat melihat detail request.
   - Superadmin dapat Approve atau Reject dengan catatan keputusan.
   - Jika disetujui, sistem menonaktifkan atau menghapus user sesuai kebijakan retensi data; status request menjadi Approved/Completed.
   - Jika ditolak, user tetap aktif; status menjadi Rejected dan alasan penolakan tercatat.
   - Admin dapat melihat status request yang diajukan, tetapi tidak dapat mengubah keputusan Superadmin.
   - Semua tahapan approval wajib masuk audit log dan tidak boleh dihapus.

6. **User manual admin**
   - Menu Panduan pada dashboard membuka situs web panduan mandiri di alamat terpisah.
   - Admin dapat mengakses panduan operasional dan aplikasi pelanggan; Superadmin juga dapat mengakses panduan khusus Superadmin.
   - Cakupan bab, prosedur, pengelolaan konten, dan aturan akses mengikuti [PRD Situs Panduan Flow Meter](PRD_Panduan_Web_Flow_Meter.md).

5. **Pembayaran dan rekonsiliasi**
   - Admin dapat melihat daftar transaksi dan status pembayaran secara otomatis.
   - Admin tidak perlu memverifikasi bukti transfer manual.
   - Admin tidak dapat mengubah status berhasil secara manual; koreksi hanya melalui proses rekonsiliasi resmi dengan audit trail.
   - Sistem menyediakan rekonsiliasi antara transaksi internal, callback provider, dan settlement report.

### 6.3 Indikasi pemakaian tinggi dan kemungkinan kebocoran air (fase setelah MVP)

Konsep ini mengacu pada dokumen `16-leak-alert-framework.md` dan skrip contoh `leak_alert.py` yang diberikan pemilik produk. Keduanya semula memakai satu pembacaan pagi per hari; rencana dua pembacaan sekitar 02.00/06.00 WIB menambah sinyal pemakaian dini hari yang harus dirancang dan diuji tersendiri. Fitur **tidak menyatakan kebocoran terdeteksi atau tidak ada kebocoran**. Keluaran hanya menunjukkan kenaikan pemakaian yang menetap dan meminta pelanggan memeriksa penyebabnya. Ini adalah aturan statistik dari data terjadwal, bukan prediksi machine learning atau pemantauan langsung.

1. **Masukan dan mutu data.** Dua pembacaan per meter per tanggal, sekitar 02.00 dan 06.00 WIB. Jika keduanya adalah angka total kumulatif dengan satuan yang sama, pemakaian dini hari = pembacaan 06.00 − pembacaan 02.00 pada tanggal yang sama; pemakaian harian = pembacaan 06.00 tanggal berikutnya − pembacaan 06.00 hari ini. Simpan pembacaan asli, waktu aktual, slot jadwal, nilai turunan, dan penanda kualitas/estimasi. Untuk aturan harian A/B, jika 1–3 tanggal pagi terlewat, bagi selisih kumulatif rata ke jumlah hari yang tercakup dan tandai sebagai estimasi; jika lebih dari 3 hari terlewat, jeda sampai 14 hari baru yang valid. **Jangan estimasi pemakaian dini hari dari total harian** jika salah satu pembacaan 02.00/06.00 hilang. Pembacaan turun, duplikat, penggantian meter, atau reset penghitung masuk peninjauan data; jangan diperlakukan sebagai pemakaian negatif atau alarm kebocoran.
2. **Pemakaian biasa.** Acuan adalah median hingga 56 hari sebelum jendela 14 hari terakhir. Rumah baru berstatus **Mempelajari pola** sampai memiliki 42 hari riwayat; pada saat itu acuan awal memakai 28 hari sebelum jendela 14 hari, lalu bertambah sampai 56 hari ketika riwayat mencukupi. Acuan per meter/pelanggan disimpan bersama tanggal perhitungan dan jumlah hari yang dipakai. Saat indikasi masih terbuka, acuan dibekukan agar hari tinggi tidak dianggap biasa.
3. **Aturan awal.** A: minimal 13 dari 14 hari terakhir memiliki pemakaian ≥ median + 100 liter per hari. B: 3 hari berturut-turut memiliki pemakaian ≥ `max(2 × median, median + 500 liter)` per hari. Ambang ini adalah nilai uji awal, bukan ambang resmi. Periode dan sampel estimasi harus terlihat oleh petugas; dampak estimasi terhadap akurasi perlu diukur pada uji diam-diam.
   - **Sinyal dini hari terpisah.** Simpan selisih 02.00–06.00 sebagai liter per 4 jam beserta durasi aktual; bandingkan dengan kebiasaan pada interval waktu yang sama setelah riwayat malam memadai. Konsumsi rumah tidak selalu nol ketika penghuni tidur (misalnya tangki, toilet, mesin cuci, penghuni terjaga). Pola kenaikan pada beberapa dini hari berturut-turut dapat menaikkan prioritas pemeriksaan, tetapi ambang jumlah liter, jumlah malam, dan toleransi jam kirim harus ditentukan lewat pilot; jangan menerapkan ambang A/B harian langsung pada interval 4 jam. Jika rentang waktu terlalu berbeda dari jadwal atau salah satu pembacaan hilang, statusnya **Data dini hari belum cukup**.
4. **Siklus indikasi.** Buka satu indikasi per meter saat aturan A atau B terpenuhi; simpan aturan pemicu, median beku, tanggal mulai, kelebihan liter per hari, serta jejak pembacaan. Jangan mengirim pesan berulang selama indikasi sama terbuka. Tutup ketika kedua aturan tidak lagi berlaku. Jika masih terbuka setelah 30 hari, pindahkan ke status **Belum terselesaikan**, pertahankan riwayat untuk tindak lanjut petugas, dan jangan langsung membuka indikasi baru dari data yang sama. Konsep sumber mengusulkan belajar ulang dari 14 hari sebelum indikasi; aturan detail jeda dan perhitungan ulang harus dipastikan dalam pilot agar kenaikan berkepanjangan tidak dinormalisasi diam-diam.
5. **Dashboard Admin/Superadmin.** Daftar terpisah dari alarm baterai dan gangguan perangkat, berlabel **Pemakaian lebih tinggi; penyebab belum diketahui**. Tampilkan pelanggan/meter, wilayah, aturan A/B, pemakaian biasa, 14 hari terakhir, kelebihan liter per hari, lama indikasi, mutu data, jawaban pelanggan, dan status tindak lanjut. Sediakan pencarian, filter, dan urutkan kelebihan liter terbesar lebih dulu. Admin hanya melihat wilayahnya; tindakan dan perubahan aturan tercatat dalam audit.
6. **Aplikasi pelanggan.** Setelah pilot disetujui, tampilkan satu pemberitahuan per indikasi dan pertanyaan apakah ada tamu atau perubahan kebiasaan. Contoh A: “Pemakaian air lebih tinggi dari biasanya selama 2 minggu terakhir. Jika tidak ada perubahan di rumah, mohon periksa.” Contoh B: “Pemakaian air jauh lebih tinggi dari biasanya selama 3 hari. Mohon periksa hari ini.” Jika sinyal dini hari digunakan, sebutkan intervalnya secara tepat, misalnya “Pemakaian pukul 02.00–06.00 lebih tinggi dari kebiasaan”; jangan menyebut pemakaian sepanjang malam. Tanpa indikasi, gunakan “Tidak ada kenaikan pemakaian yang tidak biasa.” Jangan memakai frasa “kebocoran terdeteksi” atau “tidak ada kebocoran”. Panduan dapat menjelaskan pemeriksaan fisik keran, tangki, toilet, dan meter selama 30 menit; dua pembacaan terjadwal aplikasi tidak dapat membuktikan hasil pemeriksaan 30 menit.
7. **Batas kemampuan dan peluncuran.** Kebocoran sangat kecil (sekitar 5 liter/jam atau kurang), kebocoran yang sudah ada sebelum riwayat terbentuk, dan perubahan kebiasaan dapat luput atau memicu salah alarm. Jalankan mode diam-diam pada data nyata, ukur false alert/temuan petugas dan efek hari estimasi, lalu kalibrasi ambang serta copy bersama operator PDAM sebelum pemberitahuan pelanggan diaktifkan.

## 7. Alur Autentikasi dan Keamanan

### Kebijakan percobaan login

- User mendapat maksimal 3 kali percobaan password salah secara berurutan.
- Setelah percobaan ke-3 gagal, akun dikunci sementara selama 15 menit.
- Selama lockout, login dengan password yang benar tetap ditolak dan user melihat waktu tunggu yang tersisa.
- Setelah 15 menit, akun dapat mencoba login kembali dan counter percobaan direset.
- Jika login berhasil sebelum lockout, counter percobaan salah direset menjadi nol.
- Rate limit diterapkan berdasarkan kombinasi account, device, dan IP untuk mengurangi brute force.
- Setiap percobaan gagal dan lockout dicatat dalam audit/security log.
- Superadmin dapat melakukan unlock manual hanya dengan alasan dan audit log.

### Sesi Admin dan Superadmin

- Sesi web berakhir setelah 30 menit tanpa aktivitas pengguna di dashboard. Pembacaan data otomatis atau tab yang sekadar terbuka tidak memperpanjang sesi.
- Server memeriksa waktu aktivitas pada setiap akses; frontend juga melakukan logout otomatis. Batas absolut sesi 8 jam.
- Token sesi acak hanya dikirim sebagai cookie `HttpOnly`, `SameSite=Strict`, `Secure` pada HTTPS dan disimpan sebagai hash di PostgreSQL. Token tidak boleh muncul dalam URL, query string, fragment, log, atau penyimpanan JavaScript.
- Logout, penonaktifan akun, dan reset password oleh Superadmin mencabut sesi lama.
- Superadmin melihat audit login, pembacaan data, perubahan data, dan penolakan izin. Peristiwa penolakan ditandai `Perlu tinjau`; Superadmin dapat memfilter menurut staf, wilayah, tanggal, tindakan, status, dan kata kunci, lalu memberi catatan tinjauan.
- Daftar pelanggan, meter, gateway, alarm, dan audit menyediakan pencarian serta filter sesuai konteks.

### Perlindungan DDoS dan abuse

- Frontend web dan API ditempatkan di belakang CDN/WAF, misalnya CloudFront dan AWS WAF.
- Terapkan rate limit berlapis pada endpoint login, OTP, reset password, payment, dan endpoint publik.
- Rate limit login dibatasi berdasarkan account, IP, device fingerprint, dan kombinasi identifier; jangan hanya berdasarkan IP.
- Gunakan CAPTCHA atau challenge tambahan jika pola request terdeteksi mencurigakan.
- Endpoint OTP memiliki cooldown pengiriman dan batas harian agar email tidak disalahgunakan.
- Backend hanya menerima request HTTPS dengan validasi payload, ukuran body, timeout, dan connection limit.
- Gunakan queue untuk email OTP, notifikasi, ingestion, dan payment callback agar request burst tidak langsung membebani API.
- PostgreSQL pada server diakses melalui connection pooling dan query menggunakan index serta pagination.
- API memiliki health check, monitoring latency/error rate, alerting, dan auto-scaling berdasarkan CPU, memory, serta request rate.
- Log keamanan menyimpan pola IP, user-agent, endpoint, status response, dan correlation ID tanpa menyimpan password atau OTP plaintext.

### Login OTP melalui email

1. User memasukkan email terdaftar dan password.
2. Sistem memvalidasi akun dan mengirim OTP ke email terdaftar. Untuk login pertama, OTP sekaligus memverifikasi kepemilikan email.
3. User memasukkan OTP.
4. Sistem membuat sesi. Bila password masih sementara, semua menu selain ganti password dan logout diblokir.
5. OTP disimpan sebagai HMAC, berlaku 10 menit, hanya dapat dipakai sekali, maksimal lima percobaan, jeda pengiriman ulang 60 detik, dan maksimal lima pengiriman per jam per akun dan tujuan.

### Reset password

1. User memilih reset password.
2. Sistem mengirim OTP ke email terdaftar.
3. User memasukkan dan memverifikasi OTP.
4. User memasukkan old password, new password, dan confirm new password.
5. Sistem memvalidasi seluruh field lalu mengganti password.
6. Sesi lain dicabut setelah password berhasil diubah. Sesi saat ini diperbarui tanpa memasukkan token ke URL.

Jika user tidak mengetahui password lama, alur **lupa sandi** harus dipisah dari perubahan password dalam profil. Desain dan implementasi API lupa sandi tanpa password lama masih menjadi pekerjaan berikutnya; perubahan password profil saat ini memakai OTP dan password lama.

### First login user

1. Admin membuat akun user dan sistem mengirim email undangan.
2. User memasukkan email serta credential sementara.
3. Sistem mengirim OTP ke email terdaftar.
4. User memverifikasi email.
5. Sistem memblokir menu utama dan mengarahkan user ke Change Password.
6. User memasukkan old password/password sementara, new password, dan confirm new password.
7. Setelah berhasil, flag `must_change_password` dihapus dan user dapat mengakses aplikasi.
8. Jika gagal, user tetap berada dalam status first-login dan tidak dapat melewati halaman tersebut.

### Admin reset password user

1. Admin membuka detail User dan memilih Reset password.
2. Admin memasukkan password default sementara atau menggunakan generator password sesuai kebijakan sistem.
3. Sistem menampilkan konfirmasi bahwa semua sesi User akan dibatalkan.
4. Setelah disetujui, password User diganti menjadi password default dan flag `must_change_password` diaktifkan.
5. User login menggunakan password default tersebut.
6. Sistem langsung mengarahkan User ke Change Password dan memblokir akses ke menu utama.
7. User memasukkan password baru dan confirmation password.
8. Setelah berhasil, password default tidak dapat digunakan lagi dan flag `must_change_password` dihapus.

### Desain email transaksional

- Jenis email: undangan akun, OTP verifikasi email, OTP login, OTP perubahan password, dan pemberitahuan reset password oleh Admin/Superadmin.
- Format HTML responsif dan teks biasa. Identitas visual memakai navy `#123342`, teal `#16818a`, latar terang `#f2f6f6`; hierarki teks jelas dan OTP enam digit ditampilkan pada blok tersendiri. Tidak bergantung pada gambar eksternal.
- Subjek menjelaskan tindakan yang diminta. Isi OTP mencantumkan masa berlaku, sifat sekali pakai, dan petunjuk jika penerima tidak meminta kode. Undangan dan pemberitahuan reset tidak memuat password sementara maupun token.
- SMTP aktif pada pengembangan lokal; kredensial disimpan hanya dalam `.env` yang diabaikan Git. Sebelum produksi, tetapkan sender/domain resmi, SPF/DKIM/DMARC, monitoring bounce/deliverability, antrean retry, serta uji klien email. Pratinjau desain ada di `docs/email-preview.html`.

## 8. Data dan Integrasi

### Layanan pelanggan dan SLA

- Tiket memiliki nomor unik, pelanggan, meter terkait bila ada, wilayah, kategori (pembacaan, perangkat, tagihan, pembayaran, lain), prioritas, uraian, status, penanggung jawab CS, dan riwayat tindakan.
- CS, Admin wilayah, dan Superadmin dapat mencari serta memfilter tiket menurut nomor/nama/nomor pelanggan/ID meter, wilayah, kategori, status, penanggung jawab, dan keterlambatan SLA. CS hanya melihat wilayah penugasannya.
- Status: Baru → Diproses → Menunggu pelanggan/petugas lapangan → Selesai → Ditutup. Tiket selesai dapat dibuka kembali. Setiap perubahan memerlukan catatan dan tercatat di audit.
- Penugasan menyimpan identitas serta waktu CS yang menangani. Perubahan penanggung jawab tetap terlihat dalam riwayat. Jawaban untuk pelanggan dibedakan dari catatan internal. Aktor respons pertama dan aktor penyelesaian disimpan tersendiri agar tiket yang dialihkan tidak membuat angka kinerja CS keliru.
- Rekap kinerja per CS dapat difilter 7, 30, atau 90 hari serta wilayah: tiket aktif yang ditugaskan, respons dan penyelesaian tepat waktu, dan rata-rata jam respons/penyelesaian. Periode respons mengikuti tanggal respons pertama, periode penyelesaian mengikuti tanggal penyelesaian, sementara tiket aktif adalah kondisi saat ini. Kinerja diatribusikan kepada petugas yang melakukan tindakan meski tiket kemudian dialihkan. CS melihat kinerjanya sendiri; Admin wilayah dan Superadmin melihat sesuai cakupan akses.
- SLA menghitung waktu dari tiket dibuat ke respons pertama yang ditandai sebagai jawaban pelanggan, serta waktu ke penyelesaian. Tampilan menampilkan nama CS, tenggat dan status tepat waktu/terlambat. Aturan sementara demo: respons 4 jam, selesai 24 jam untuk prioritas tinggi atau 48 jam untuk normal, dihitung kalender. Aturan resmi hari kerja dan eskalasi harus disetujui sebelum produksi.
- Tiket dari aplikasi pelanggan, pemberitahuan otomatis, dan integrasi sistem ticketing eksternal merupakan pekerjaan lanjutan.

Entitas inti: User, Customer Account, Flow Meter Device, Daily Flow Reading, Battery Reading, Invoice, Payment Transaction, Alarm, Admin, Role, Permission, Audit Log, dan OTP Challenge.

Integrasi yang dibutuhkan:

- API atau gateway penerimaan dua pembacaan flow meter terjadwal per hari.
- Service email OTP.
- Push notification service untuk alarm.
- Payment gateway/kanal pembayaran PDAM.
- API master pelanggan dan tagihan PDAM jika tersedia.

## 9. Non-Functional Requirements

- Data flow harian dan interval 02.00–06.00 tersedia setelah pasangan pembacaan yang diperlukan berhasil diingest, dengan timestamp aktual tiap titik.
- Semua endpoint memakai HTTPS. Dashboard web memakai cookie sesi server; mobile kelak memakai token yang dikirim di header, tidak pernah di URL.
- Data sensitif dienkripsi saat transit dan saat tersimpan sesuai kebijakan keamanan.
- Rate limit untuk OTP dan login, serta audit log untuk aktivitas administratif.
- Dashboard menampilkan state loading, empty, error, offline, dan stale data.
- Backup dan monitoring job ingestion, notifikasi, serta payment callback.
- Aksesibilitas dasar: kontras memadai, label jelas, dan ukuran teks dapat dibaca.

## 10. Acceptance Criteria MVP

- User dapat login dengan OTP yang valid dan ditolak jika expired/salah melebihi batas.
- User dapat melihat flow harian beserta waktu pembaruan terakhir.
- Jika perangkat mengirim kedua titik, User dapat membedakan pemakaian harian dan pemakaian 02.00–06.00; titik yang hilang tidak ditampilkan sebagai pemakaian nol.
- User dapat menyelesaikan pembayaran tanpa mengunggah bukti transfer dan menerima status otomatis dari gateway.
- Sebelum user menyetujui pembayaran, layar menunjukkan nominal resmi hasil inquiry, periode, jatuh tempo, biaya/denda yang tersedia, biaya kanal (jika ada), dan total yang akan dibayar.
- Nominal pada alur pembayaran tidak dihitung dari grafik flow meter; kegagalan inquiry tidak menghasilkan nominal perkiraan yang dapat dibayar.
- Callback pembayaran duplikat/terlambat tidak menggandakan transaksi atau menurunkan status final; transaksi pending terlindungi dari pembayaran ulang.
- Nominal historis dan rincian checkout tetap tersimpan sebagai snapshot.
- User hanya dapat mengubah password setelah OTP email valid dan old password benar.
- Admin dapat melihat daftar perangkat dan level baterainya.
- Alarm dibuat dan dikirim saat baterai melewati threshold.
- Admin dapat acknowledge dan resolve alarm dengan audit trail.
- Superadmin dapat membuat admin, memberi permission, menonaktifkan admin, dan membatasi cakupan akses.
- Superadmin dapat mereset password Admin; sesi lama berakhir dan Admin wajib mengganti password sementara pada login berikutnya.
- Data user tidak dapat diakses oleh role atau admin di luar scope permission/wilayah.
- Superadmin dapat CRUD akun Admin dan User, sedangkan Admin hanya dapat CRUD User sesuai scope.
- Admin dan Superadmin dapat memicu reset password User dengan password default sementara; User wajib menggantinya pada login berikutnya.
- Admin tidak dapat menghapus User secara langsung; penghapusan harus melalui Delete Request dengan notes alasan.
- Superadmin dapat menyetujui atau menolak Delete Request, dan seluruh keputusan tersimpan di audit log.

## 11. KPI Awal

- Persentase perangkat yang berhasil mengirim pembacaan 02.00 dan 06.00 secara terpisah.
- Persentase data harian dan interval 02.00–06.00 yang tersedia sesuai SLA.
- Waktu rata-rata dari baterai rendah sampai alarm ditangani.
- Tingkat keberhasilan pembayaran.
- Jumlah login/reset password gagal karena OTP.
- MAU dan penggunaan halaman monitoring.

## 12. Risiko dan Keputusan yang Perlu Dikonfirmasi

1. Seluruh OTP login, verifikasi first login, dan reset password dikirim melalui email.
2. Provider transactional email perlu dipilih berdasarkan deliverability, biaya, dan dukungan wilayah.
3. Nilai threshold baterai rendah dan durasi hysteresis agar alarm tidak berulang.
4. Satuan flow dan format perhitungan pemakaian.
5. Provider inquiry/tagihan dan payment gateway PAM JAYA yang memiliki otorisasi, cakupan produk, SLA, sandbox, serta callback/webhook; verifikasi dukungan inquiry nama, golongan, periode, breakdown denda/biaya, void/refund, rekonsiliasi, dan receipt.
6. Apakah biller memberikan tarif/breakdown rinci atau hanya total tagihan, serta perlakuan biaya kanal dan denda.
7. Wilayah akses admin dan struktur organisasi PDAM.
8. SLA dua slot data (02.00/06.00), toleransi keterlambatan, dan kebijakan retensi histori.
9. Konfirmasi vendor bahwa kedua kiriman memakai penghitung kumulatif yang sebanding; pastikan satuan, waktu perangkat, toleransi jadwal, dan daya tahan baterai untuk dua uplink sehari.

## 13. Rekomendasi Tech Stack

### Arsitektur

Gunakan arsitektur frontend-backend terpisah dengan API-first approach. Frontend web admin dan mobile user tidak mengakses database secara langsung; seluruh business logic, autentikasi, otorisasi, pembayaran, ingestion flow, alarm, dan audit log berada di backend API. Backend menggunakan modular monolith yang terstruktur agar mudah dipelihara dan dapat dipisah menjadi service terpisah bila volume meningkat. Proses ingestion flow harian, pengiriman notifikasi, dan payment callback dijalankan sebagai background job.

### Mobile app user

- **Framework:** Flutter dengan Dart.
- **Alasan:** satu codebase untuk Android dan iOS, cocok untuk aplikasi user, komponen UI konsisten, serta mendukung grafik dan push notification.
- **State management:** Riverpod.
- **Routing:** go_router.
- **Networking:** Dio dengan interceptor untuk token refresh dan error handling.
- **Secure storage:** flutter_secure_storage untuk access/refresh token.
- **Grafik:** fl_chart atau Syncfusion Flutter Charts jika kebutuhan analitik lebih kompleks.
- **Push notification:** Firebase Cloud Messaging.
- **Monitoring mobile:** Firebase Crashlytics dan Firebase Analytics.

### Responsive web admin dashboard

- **Framework:** Next.js dengan TypeScript.
- **UI:** Tailwind CSS dengan component library seperti shadcn/ui.
- **Data fetching:** TanStack Query.
- **Chart:** Apache ECharts atau Recharts.
- **Table:** TanStack Table dengan server-side pagination, sorting, dan filtering.
- **Responsive behavior:** desktop-first untuk operasional, tetapi wajib usable pada tablet dan mobile browser. Tabel kompleks menggunakan horizontal scroll, prioritas kolom, atau card layout pada layar kecil.

### Backend API

- **Framework:** NestJS dengan TypeScript.
- **Pemisahan aplikasi:** repository dan deployment backend terpisah dari frontend web serta mobile app.
- **API:** REST untuk mobile app dan integrasi eksternal; OpenAPI/Swagger sebagai kontrak API.
- **Akses data:** driver `pg` dengan SQL berparameter dan migrasi SQL; ORM dapat dievaluasi kemudian bila diperlukan.
- **Authentication:** dashboard web memakai sesi server dengan cookie `HttpOnly`, `SameSite=Strict`, `Secure` di HTTPS, idle timeout 30 menit dan batas absolut 8 jam. Token sesi tidak masuk URL atau penyimpanan JavaScript. Mobile kelak memakai token berumur pendek di secure storage dengan rotasi refresh token. OTP email dan RBAC tetap wajib.
- **Validation:** class-validator atau Zod pada boundary API.
- **Job processing:** BullMQ dengan Redis untuk OTP delivery, ingestion harian, alarm, retry, dan notifikasi.
- **Email OTP:** provider transactional email seperti SendGrid, Mailgun, atau Amazon SES; pilih berdasarkan wilayah, biaya, dan deliverability.
- **Payment:** adapter layer ke payment gateway/API PDAM agar provider dapat diganti tanpa mengubah domain pembayaran; wajib mendukung webhook/callback dan idempotency.

### Database dan penyimpanan

- **Database utama:** PostgreSQL langsung pada server terpisah.
- **Alasan:** PostgreSQL memenuhi kebutuhan transaksi pembayaran, role/permission, audit log, dan relasi pelanggan-perangkat. Operasional server, backup, dan pemulihan menjadi tanggung jawab tim.
- **Cache dan queue:** Redis.
- **Object storage:** penyimpanan kompatibel S3 untuk receipt, export, manual, dan file operasional.
- **Time-series:** mulai dengan tabel PostgreSQL terpartisi berdasarkan tanggal; pertimbangkan TimescaleDB bila volume telemetry meningkat signifikan.

### Infrastruktur dan delivery

- **Cloud:** server atau cloud provider pilihan untuk frontend/backend dan PostgreSQL; database tidak bergantung pada platform BaaS.
- **Compute:** container atau VM untuk web, API, worker, dan PostgreSQL terpisah; Redis, object storage, dan CDN/WAF bila diperlukan.
- **Container:** Docker.
- **CI/CD:** GitHub Actions.
- **Infrastructure as Code:** Terraform.
- **Observability:** Sentry untuk error aplikasi, CloudWatch untuk log/metric, dan OpenTelemetry bila tracing lintas service diperlukan.
- **Secrets:** secret manager server atau cloud untuk password database, email OTP, payment, dan kredensial vendor; tidak diekspos ke frontend.

### Kontrak komunikasi frontend-backend

- Frontend web dan mobile hanya berkomunikasi melalui REST API yang terdokumentasi dengan OpenAPI.
- Backend menjadi sumber kebenaran untuk RBAC, scope wilayah, status pembayaran, status alarm, dan validasi data.
- API memakai versioning, misalnya `/api/v1`.
- Environment frontend dan backend dipisahkan untuk local, staging, dan production.
- CORS, token policy, rate limit, dan error response dikonfigurasi di backend.

### Keamanan

- TLS untuk seluruh komunikasi.
- Hash password dengan Argon2id atau bcrypt dengan cost yang sesuai.
- OTP disimpan sebagai hash dengan TTL, bukan plaintext.
- Rate limiting berbasis identifier dan device/IP untuk login serta OTP.
- RBAC dan scope wilayah diterapkan di backend, bukan hanya disembunyikan di UI.
- Audit log immutable untuk perubahan role, password, alarm, payment status, dan konfigurasi threshold.
- Database backup otomatis, point-in-time recovery, dan uji restore berkala.

### Rekomendasi lingkungan

| Lingkungan | Tujuan | Komponen minimum |
|---|---|---|
| Local | Pengembangan | Docker Compose, PostgreSQL, Redis, mock email/payment |
| Staging | QA dan UAT | Infrastruktur mirip production, sandbox payment, test notification |
| Production | Operasional | ECS, RDS Multi-AZ bila dibutuhkan, Redis, S3, monitoring, backup |

### Alasan pemilihan keseluruhan

Kombinasi Flutter, Next.js, NestJS, PostgreSQL, Redis, dan AWS memberi pemisahan frontend-backend yang jelas, type safety, keamanan, kemudahan pengembangan fitur kompleks, serta jalur skalabilitas. PostgreSQL menangani data bisnis dan pembayaran, sedangkan Redis/BullMQ menangani proses asynchronous seperti OTP, ingestion, alarm, dan retry tanpa membebani request utama.

### Struktur modul backend yang disarankan

`auth`, `users`, `customers`, `devices`, `flow-readings`, `battery-readings`, `alarms`, `billing`, `payments`, `notifications`, `roles-permissions`, `audit-logs`, dan `ingestion`.
