# PRD — Situs Panduan Flow Meter

**Status:** Draft untuk desain dan pengembangan  
**Produk terkait:** Aplikasi pelanggan Flow Meter dan dashboard Admin/Superadmin  
**Bentuk:** Situs web panduan mandiri, terpisah dari dashboard operasional  
**Bahasa awal:** Bahasa Indonesia

## 1. Ringkasan

Situs panduan menjelaskan setiap tugas yang dapat dilakukan pelanggan, Admin, dan Superadmin. Pengguna membuka artikel dari menu **Panduan** pada aplikasi atau dashboard, tetapi kontennya tampil di situs web tersendiri dengan alamat, navigasi, pencarian, dan rilis yang terpisah. Panduan pelanggan dapat dibuka dari aplikasi mobile. Panduan Admin dan Superadmin hanya dapat dibuka oleh akun yang berhak.

Kedalaman dan susunan bab mengacu pada [manual operasional Comcore](https://water.comcore.cc:6024/operate/en/manual.html): daftar isi bertingkat, prosedur per fitur, gambar antarmuka, dan catatan penting. Isi, nama menu, serta tangkapan layar harus sesuai produk Flow Meter yang dibangun; manual referensi bukan spesifikasi fitur produk ini.

## 2. Tujuan dan ukuran keberhasilan

1. Pelanggan mampu menyelesaikan login pertama, membaca data meter, membayar tagihan, dan menangani masalah umum tanpa bantuan petugas.
2. Admin mampu melakukan tugas operasional sesuai hak akses dengan prosedur yang bisa diikuti langkah demi langkah.
3. Superadmin memiliki petunjuk terpisah untuk persetujuan penghapusan, pengelolaan Admin, dan role.
4. Setiap artikel menampilkan versi aplikasi yang berlaku, tanggal pembaruan, prasyarat, hasil yang diharapkan, dan penanganan kesalahan.
5. Tautan dari layar aplikasi membawa pengguna langsung ke artikel yang relevan, bukan hanya beranda panduan.

**Indikator setelah rilis:** persentase pencarian yang berakhir pada artikel, artikel yang mendapat umpan balik “membantu”, topik pencarian tanpa hasil, dan tiket dukungan untuk alur yang sudah didokumentasikan. Angka target ditetapkan setelah ada baseline penggunaan.

## 3. Batas produk dan akses

| Area | Pelanggan | Admin | Superadmin |
|---|---|---|---|
| Panduan aplikasi pelanggan | Baca | Baca | Baca |
| Panduan dashboard Admin | Tidak | Baca | Baca |
| Panduan Superadmin | Tidak | Tidak | Baca |
| Menyusun dan menerbitkan artikel | Tidak | Tidak | Pengelola konten yang ditunjuk |

- Situs memiliki host/subdomain sendiri, misalnya `panduan.<domain-produk>`; nama final ditentukan saat deployment. Dashboard tetap memakai domain dan shell navigasinya sendiri.
- Situs panduan pelanggan boleh dibuka tanpa login agar artikel login pertama, OTP, dan pemulihan akun tetap dapat diakses. Isinya tidak memuat data pribadi atau konfigurasi internal.
- Halaman Admin dan Superadmin memerlukan sesi aktif dan pemeriksaan role di sisi server. Tautan langsung, hasil pencarian, dan API konten juga harus mengikuti batas akses yang sama.
- Aplikasi mobile membuka artikel melalui browser/in-app browser dengan tombol kembali ke aplikasi. Dashboard membuka situs panduan di tab baru atau panel browser yang jelas alamatnya.
- Situs panduan tidak menjadi tempat mengubah data meter, akun, alarm, role, maupun pembayaran. Artikel dapat menautkan pengguna kembali ke layar produk yang sesuai.

## 4. Struktur situs

### Navigasi global

- Header: logo/identitas produk, pencarian, pilihan bagian yang diizinkan, dan tautan kembali ke aplikasi/dashboard.
- Sidebar atau daftar isi: bab dan subbab; pada mobile menjadi menu yang mudah dibuka dan ditutup.
- Isi artikel: judul, ringkasan, prasyarat, langkah, gambar bernomor, hasil, penanganan masalah, artikel terkait.
- Daftar isi di dalam artikel untuk halaman panjang, tautan anchor yang bisa disalin, dan tombol **Sebelumnya/Berikutnya**.
- Breadcrumb menunjukkan posisi artikel. Status versi dan tanggal diperbarui terlihat tanpa perlu menggulir ke akhir.
- Pencarian mengutamakan judul, kata kunci, dan isi; hasil dibatasi oleh hak akses. Hasil kosong menampilkan saran istilah dan kanal bantuan.
- Kategori “Masalah umum” dan glosarium tersedia dari seluruh halaman.

### Rute awal yang disarankan

| Rute | Isi | Akses |
|---|---|---|
| `/app` | Beranda panduan pelanggan | Publik |
| `/app/akun/...` | Undangan, OTP, login, kata sandi | Publik |
| `/app/meter/...` | Pemakaian, histori, kondisi meter | Publik |
| `/app/tagihan/...` | Tagihan dan pembayaran | Publik |
| `/app/bantuan/...` | Notifikasi, profil, FAQ, masalah umum | Publik |
| `/admin` | Beranda panduan operasional | Admin dan Superadmin |
| `/admin/pelanggan/...` | Pengelolaan pelanggan | Admin dan Superadmin |
| `/admin/perangkat/...` | Meter, gateway, alarm, laporan | Admin dan Superadmin |
| `/superadmin/...` | Admin, role, persetujuan, audit | Superadmin |

Rute harus stabil. Jika judul artikel berubah, rute lama diarahkan ke rute baru agar tautan dari aplikasi tidak rusak.

## 5. Standar setiap artikel

Setiap artikel wajib memuat:

1. **Tujuan tugas:** apa yang akan dicapai dan siapa yang boleh melakukannya.
2. **Prasyarat:** status akun, koneksi internet, email terdaftar, tagihan aktif, atau permission yang diperlukan.
3. **Langkah bernomor:** satu aksi jelas per langkah, memakai nama tombol persis seperti UI yang dirilis.
4. **Gambar:** tangkapan layar terbaru dengan nomor/caption; bagian sensitif disamarkan; ukuran cocok untuk mobile dan desktop.
5. **Hasil yang diharapkan:** status akhir yang dapat diperiksa pengguna.
6. **Jika gagal:** pesan yang mungkin muncul, penyebab yang bisa dipastikan, dan langkah pemulihan yang aman.
7. **Catatan penting:** batasan data harian, keamanan OTP/kata sandi, status pembayaran otomatis, atau konsekuensi tindakan.
8. **Metadata:** pemilik konten, tanggal diperbarui, versi produk, kata kunci, dan artikel terkait.

Artikel prosedural tidak boleh berhenti pada daftar fitur. Semua alur di bagian 6–8 harus ditulis sebagai langkah nyata saat UI final tersedia. Tangkapan layar dan teks harus diperbarui bersama perubahan UI.

## 6. Isi panduan aplikasi pelanggan

| Bab/artikel | Penjelasan wajib dan skenario |
|---|---|
| Mulai menggunakan aplikasi | Cara memperoleh akun dari Admin, informasi yang diperlukan, undangan email, instalasi Android/iOS, serta syarat koneksi dan email aktif. Tegaskan pelanggan tidak mendaftar sendiri. |
| Verifikasi email pertama kali | Buka aplikasi, isi identitas/akun sesuai undangan, minta OTP email, temukan email, isi kode, status berhasil, kedaluwarsa, kode salah, dan kirim ulang. |
| Ganti kata sandi wajib | Setelah email terverifikasi, masukkan kata sandi sementara/default yang diberikan Admin lalu kata sandi baru dan konfirmasi. Akses beranda hanya setelah berhasil. Terangkan kasus ketika Admin mereset kata sandi di kemudian hari. |
| Login berikutnya | Cara memasukkan kredensial dan OTP email, keluar akun, sesi berakhir, serta penguncian sementara setelah tiga kata sandi salah selama 15 menit. Tampilkan pesan yang aman dan waktu coba lagi. |
| Beranda dan arti angka | Jelaskan “pemakaian hari ini” atau “pemakaian terakhir” sesuai data yang tersedia, satuan m³, waktu pembaruan terakhir, tagihan berjalan, status meter, dan shortcut. Bila data harian belum masuk, tampilkan “Belum ada pembacaan hari ini”, bukan angka nol yang menyesatkan. |
| Pemakaian dan histori | Cara membuka grafik, memilih rentang tanggal, membaca volume harian dibanding angka meter kumulatif, melihat hari tanpa data, dan menyadari data diperbarui satu kali sehari. Tidak ada klaim data per menit. |
| Detail meter | Arti ID/nomor meter, status koneksi, komunikasi terakhir, baterai, pembacaan terakhir, serta hubungan satu pelanggan dengan meter yang ditetapkan Admin. Jelaskan kapan menghubungi petugas. |
| Kondisi dan alarm meter | Arti baterai rendah, meter tidak mengirim data, alarm terbuka/selesai, dan bahwa alarm operasional ditangani Admin. Jangan memberi instruksi pelanggan untuk membuka perangkat sendiri. |
| Tagihan PAM JAYA | Jelaskan bahwa nominal resmi berasal dari inquiry PAM JAYA/provider berwenang. Tampilkan cara memeriksa nomor pelanggan, nama, periode, jatuh tempo, pokok, denda, biaya lain, biaya kanal, dan total. Terangkan bahwa kelompok pelanggan dan blok pemakaian memengaruhi tarif; grafik flow harian bukan invoice dan tidak dipakai aplikasi untuk menentukan nominal resmi. |
| Membayar tagihan otomatis | Pilih tagihan aktif, cocokkan identitas/nomor pelanggan dan total, baca biaya kanal, setujui, pilih kanal, selesaikan instruksi provider, lalu kembali ke aplikasi. Pembayaran otomatis diperbarui lewat callback; user tidak mengunggah bukti transfer dan Admin tidak memverifikasi pembayaran manual. |
| Status pembayaran | Arti pending, berhasil, gagal, kedaluwarsa, dan perlu rekonsiliasi. Saat pending, jangan membayar ulang. Muat ulang status setelah menunggu; jika dana terdebet tetapi status tidak berubah, catat nomor referensi, waktu, kanal, dan hubungi bantuan resmi. Jangan mengirim OTP atau kata sandi. |
| Biaya dan perbedaan nominal | Bedakan pokok, denda, komponen tagihan resmi, biaya kanal, dan total. Jelaskan bahwa tarif berbeda menurut kelompok/kategori/blok dan ketentuan PAM JAYA yang berlaku. Jika provider tidak mengirim breakdown, arahkan ke kanal resmi PAM JAYA; jangan memakai angka contoh dari artikel sebagai tarif aktual. |
| Riwayat dan bukti bayar | Cara membuka transaksi lama, melihat tanggal/nominal/referensi, mengunduh atau membagikan bukti bayar digital yang sudah tersedia, dan apa yang ditampilkan saat bukti belum siap. |
| Notifikasi | Jenis notifikasi pembacaan harian, tagihan, pembayaran, dan informasi meter; cara membuka detail serta arti waktu kejadian dibanding waktu diterima. |
| Profil dan ubah kata sandi | Cara melihat email terdaftar dan nomor pelanggan. Untuk perubahan dari profil: minta OTP email, verifikasi, isi kata sandi lama, baru, dan konfirmasi; jelaskan kesalahan kata sandi lama/kode salah serta sesi setelah perubahan. |
| Akses hilang dan bantuan | Cara menangani email tidak bisa diakses, OTP tidak sampai, akun terkunci, kata sandi sementara dari Admin, data kosong, tagihan tidak tampil, dan status pembayaran belum sinkron. Sertakan kanal bantuan resmi yang dapat diubah pengelola konten. |
| Istilah dan FAQ | Definisi m³, pemakaian harian, angka meter kumulatif, pembaruan terakhir, pending, baterai rendah; jawaban singkat yang menautkan artikel prosedur. |

### Contoh detail artikel: “Melihat pemakaian harian”

1. Buka aplikasi dan pilih **Beranda** atau **Riwayat**.
2. Periksa waktu **Terakhir diperbarui** di dekat nilai meter.
3. Baca nilai pemakaian dalam m³ untuk tanggal yang ditampilkan. Jika memilih rentang di Riwayat, grafik menampilkan setiap hari yang memiliki pembacaan.
4. Ketuk titik grafik untuk melihat tanggal dan nilai tepatnya. Hari tanpa pembacaan ditandai sebagai data tidak tersedia.
5. Untuk memastikan angka tagihan, buka **Tagihan** karena perhitungan penagihan mengikuti periode dan tarif resmi.

**Hasil:** pengguna mengetahui pemakaian dan tanggal data. **Jika belum ada data:** tampilkan status belum ada pembacaan, waktu komunikasi terakhir bila ada, dan tautan “Mengapa data belum muncul?”.

### Contoh detail artikel: “Pembayaran belum berubah menjadi lunas”

1. Buka **Tagihan → Riwayat pembayaran**, pilih transaksi berdasarkan nomor referensi.
2. Periksa status, kanal, total, periode tagihan, dan waktu pembaruan terakhir.
3. Jika **Pending**, tunggu provider lalu muat ulang status. Jangan membuat transaksi kedua selama transaksi lama masih aktif.
4. Jika **Gagal** atau **Kedaluwarsa**, pastikan transaksi lama tidak terdebit dan sudah tidak aktif sebelum memulai pembayaran baru.
5. Jika dana terdebet tetapi status tetap pending, gunakan **Bantuan** dengan nomor referensi, waktu, kanal, dan nilai transaksi; jangan kirim OTP/kata sandi dan jangan membayar ulang.

**Hasil:** pengguna dapat membedakan transaksi yang masih diproses dari transaksi yang perlu tindak lanjut.

## 7. Isi panduan Admin

| Bab/artikel | Penjelasan wajib dan skenario |
|---|---|
| Akses dashboard | Login Admin, OTP email jika berlaku, sesi, penguncian setelah tiga kesalahan kata sandi, keluar aman, tampilan desktop/tablet/mobile browser. |
| Ikhtisar | Arti total pelanggan, meter aktif/offline, pembacaan harian, alarm, baterai rendah, waktu data, dan filter wilayah; cara membuka detail dari kartu/grafik. |
| Kelola pelanggan | Cari/filter, lihat detail, buat akun dari nomor pelanggan, hubungkan meter, ubah data, status undangan, kirim ulang verifikasi, impor batch bila tersedia, serta audit perubahan. |
| Reset kata sandi pelanggan | Buka detail pelanggan, pilih reset, tentukan kata sandi sementara yang memenuhi aturan, konfirmasi, salin sekali saja melalui kanal aman, dan pastikan pelanggan wajib mengganti kata sandi saat login. Sesi lama dibatalkan; email pemberitahuan tidak berisi kata sandi. |
| Ajukan penghapusan pelanggan | Dari detail pelanggan isi alasan/notes wajib, tinjau dampak, kirim permintaan, pantau status. Admin tidak dapat menyetujui sendiri. |
| Meter dan gateway | Cari ID, hubungkan ke pelanggan/wilayah sesuai permission, lihat status dan komunikasi terakhir, baterai, histori pembacaan, informasi gateway. Aksi kontrol jarak jauh hanya didokumentasikan bila benar-benar termasuk produk yang dirilis dan diizinkan. |
| Alarm | Filter menurut jenis/level/status, buka detail, akui/tangani/tunda/selesaikan dengan catatan, pahami baterai rendah dan data tidak masuk. Jelaskan deduplikasi dan eskalasi yang diterapkan. |
| Laporan | Laporan pembacaan harian/bulanan, pemakaian, keberhasilan pengumpulan, alarm, filter dan ekspor. Jelaskan rumus/rentang dan arti data kosong. |
| Pembayaran | Lihat transaksi dan rekonsiliasi, status callback, cari referensi, tindak lanjut ketidaksesuaian. Admin tidak memverifikasi bukti transfer manual dan tidak mengubah transaksi menjadi berhasil secara manual. |
| Panduan aplikasi pelanggan | Admin dapat membaca semua artikel pelanggan untuk membantu menjawab pertanyaan; tautan ke artikel dapat disalin. |
| Masalah operasional | OTP email, pembacaan belum tiba, meter offline, baterai rendah, webhook pembayaran tertunda, dan kapan harus eskalasi ke Superadmin/teknis. |

## 8. Isi panduan Superadmin

| Bab/artikel | Penjelasan wajib dan skenario |
|---|---|
| Kelola Admin | Buat, lihat, ubah, nonaktifkan/hapus sesuai kebijakan, tetapkan wilayah dan hak akses, serta lihat audit. |
| Role dan permission | Buat/ubah role Admin, rincian permission, cakupan data, pemeriksaan dampak sebelum menyimpan, dan contoh matriks hak akses. |
| Persetujuan penghapusan | Lihat permintaan Admin beserta alasan, data target, dan dampak retensi; setujui atau tolak dengan catatan; pahami apakah tindakan akhir berupa nonaktif/hapus sesuai kebijakan data. Semua tahap diaudit. |
| Pengaturan alarm | Ambang baterai, penerima notifikasi, eskalasi, dan cara menguji pengaturan tanpa membuat alarm produksi palsu. |
| Audit dan keamanan | Filter log perubahan akun, role, reset kata sandi, persetujuan, dan pembayaran; siapa dapat mengaksesnya serta cara menindaklanjuti kejadian. |
| Kelola konten panduan | Alur draft, review, publish, arsip, penggantian screenshot, dan rollback artikel. Jika pengelola konten bukan Superadmin, izin khusus diperlukan. |

## 9. Perilaku UI dan desain

- Gaya mengikuti identitas Flow Meter: tipografi terbaca, kontras jelas, ikon hanya bila membantu, dan screenshot produk aktual. Hindari dekorasi kosong dan blok teks kecil.
- Lebar isi artikel nyaman dibaca; halaman panjang memakai subjudul, daftar isi, dan gambar bertahap. Tidak ada elemen yang saling menimpa pada lebar 360 px sampai desktop.
- Gambar dapat diperbesar; caption menjelaskan tindakan atau status, bukan hanya “Gambar 1”. Alternatif teks tersedia untuk informasi penting dalam gambar.
- Pencarian mudah dijangkau dengan keyboard, mempunyai status memuat/kosong/gagal, dan dapat dibuka di mobile.
- Tautan eksternal ditandai; tautan kembali ke aplikasi tidak menghilangkan posisi baca bila pengguna kembali ke panduan.
- Mode terang sebagai dasar. Mode gelap dapat masuk fase berikutnya jika desain dan pengujian aksesibilitas siap.

## 10. Konten, publikasi, dan integrasi

- **Rekomendasi implementasi:** aplikasi Next.js terpisah dari frontend dashboard, dengan konten MDX/Markdown berversi di repository sendiri. Build dan deployment situs panduan tidak bergantung pada rilis dashboard. Backend NestJS tetap menjadi sumber hak akses untuk panduan Admin/Superadmin; halaman pelanggan dapat disajikan statis/CDN.
- Saat implementasi, pilih mekanisme autentikasi antardomain yang aman untuk artikel Admin. Sesi tidak dibagikan melalui query string. Semua pemeriksaan izin dilakukan server-side, termasuk pencarian dan media terbatas.
- Artikel mempunyai ID stabil, slug, role minimum, versi aplikasi, pemilik, reviewer, status draft/review/published/archived, dan riwayat perubahan.
- Setiap perubahan label menu, langkah autentikasi, status pembayaran, atau desain layar memicu review artikel terkait sebelum rilis fitur. Artikel yang belum cocok dengan rilis baru ditandai dan ditahan dari publikasi bila menyesatkan.
- Screenshot berasal dari lingkungan demo dengan data fiktif. Tidak boleh ada email, nomor pelanggan, token, atau detail transaksi nyata.
- Pencarian mengindeks hanya konten yang terbit dan sesuai hak akses. Analitik pencarian tidak menyimpan OTP, kata sandi, atau data pembayaran sensitif.
- SEO boleh aktif untuk panduan pelanggan publik; bagian Admin/Superadmin tidak diindeks mesin pencari dan tetap memerlukan autentikasi.
- Tautan dari aplikasi/dashboard menggunakan mapping layar-ke-artikel yang diuji otomatis atau dicek saat rilis; bila artikel dipindah, redirect disiapkan.

## 11. Kriteria penerimaan MVP

1. Situs panduan berjalan di deployment dan navigasi terpisah dari dashboard; menu bantuan pada aplikasi dan dashboard membukanya dengan konteks yang benar.
2. Seluruh artikel pada bagian 6–8 tersedia sesuai role. Artikel prosedural memenuhi standar bagian 5 dan memakai screenshot dari UI final.
3. Pelanggan hanya melihat dan menemukan artikel pelanggan. Admin melihat artikel Admin dan pelanggan. Superadmin melihat semua bagian. Akses langsung ke URL yang dilarang ditolak dengan benar.
4. Pencarian, daftar isi, anchor, breadcrumb, artikel terkait, dan navigasi sebelumnya/berikutnya bekerja pada desktop dan mobile.
5. Pengujian pada lebar 360, 390, 768, dan 1440 px tidak menemukan teks terpotong, gambar menimpa konten, atau tombol yang tidak dapat diakses.
6. Artikel pembayaran menjelaskan inquiry tagihan PAM JAYA/provider resmi, breakdown biaya yang tersedia, biaya kanal, callback otomatis, perlindungan pembayaran ganda, dan tidak menawarkan unggah bukti transfer.
7. Artikel tidak mencantumkan angka tarif tetap kecuali angka itu merupakan data demo yang diberi label jelas atau konten tarif yang diverifikasi pemilik konten terhadap ketentuan PAM JAYA terkini.
8. Artikel flow menegaskan pembaruan satu kali sehari dan membedakan grafik pemakaian dari invoice resmi.
7. Alur login pertama dan reset Admin menjelaskan OTP email serta kewajiban ganti kata sandi setelah kata sandi sementara ditetapkan.
8. Semua gambar menggunakan data fiktif; review keamanan memeriksa artikel Admin, hasil pencarian, dan file media dari akses pelanggan.
9. Artikel memiliki pemilik, tanggal pembaruan, dan versi aplikasi. Editor dapat menerbitkan koreksi dan mengembalikan versi sebelumnya.

## 12. Di luar MVP dan keputusan terbuka

**Di luar MVP:** chatbot, video tutorial, lokalisasi penuh bahasa lain, personalisasi artikel berdasarkan riwayat pengguna, dan panduan data flow per menit karena fitur tersebut sendiri belum dirilis.

**Keputusan sebelum implementasi:** nama domain final, siapa pemilik dan reviewer konten, kanal bantuan resmi, batas retensi versi artikel, cara SSO antardomain untuk Admin, serta daftar layar final yang akan dipotret. Keputusan ini tidak menghalangi penyusunan artikel dan desain awal.
