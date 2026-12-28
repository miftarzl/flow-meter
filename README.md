# AQUA / FLOW

Dashboard admin web dan API terpisah untuk monitoring flow meter. Tahap ini memakai data **DEMO**; koneksi Comcore produksi belum aktif karena manual publik belum menyertakan kontrak API.

## Menjalankan lokal

Persyaratan: Node.js 22+ dan npm.

```powershell
npm install
npm run dev:api
```

Di terminal lain:

```powershell
npm run dev:web
```

Buka `http://localhost:3000`. API berjalan di `http://localhost:4000/api/v1`.

Halaman tersedia: akses demo, ringkasan, pemantauan pelanggan dan detailnya, daftar dan detail meter, inventaris gateway, alarm, serta konfigurasi koneksi Comcore. Tombol **Keluar** mengakhiri sesi demo browser (`sessionStorage`); ini belum autentikasi produksi dan endpoint API demo masih terbuka. Konfigurasi yang disimpan pada halaman koneksi merupakan draft nonrahasia di `localStorage` browser, bukan konfigurasi server produksi. Jangan masukkan API key atau token di sana.

Detail pelanggan dan detail meter menampilkan grafik pemakaian harian tujuh hari. Titik yang tidak menerima pembacaan ditampilkan sebagai data tidak tersedia, bukan 0 m³.

## Integrasi Comcore

Dokumentasi [manual operasional Comcore](https://water.comcore.cc:6024/operate/en/manual.html#%E2%98%85important-notes) menyebut Gateway Management, Gateway Meter Management, dan Gateway Profile Management, termasuk Gateway EUI dan distribusi meter ke gateway. [Produk smart water meter Comcore](https://www.comcore.com.sg/index/Product/info.html?cate=15&id=24) mencantumkan pilihan komunikasi LoRaWAN, LoRa dan NB-IoT. [Solusi AMI Comcore](https://www.comcore.com.sg/index.php/index/Com/index.html?cate=21) menyebut Open API, tetapi dokumen yang tersedia belum memberi endpoint atau skema autentikasi.

Implementasi produksi membutuhkan spesifikasi resmi: endpoint/API atau akses network server, autentikasi, payload contoh, kepemilikan RSSI/SNR, perbedaan flow kumulatif dan harian, format waktu, EUI, batas laju, dan prosedur retry. Setelah tersedia, sambungkan adapter backend ke Supabase PostgreSQL; jangan akses perangkat langsung dari frontend.

Lihat [pekerjaan tersisa](PEKERJAAN_TERSISA.md) dan [PRD](PRD_Flow_Meter_Monitoring.md).
