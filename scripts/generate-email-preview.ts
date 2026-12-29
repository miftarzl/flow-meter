import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { emailHtml } from "../apps/api/src/email";

const directory = resolve("docs");
mkdirSync(directory, { recursive: true });
const previews = {
  "email-preview.html": emailHtml(
  "Verifikasi email Anda",
  "Masukkan kode berikut pada halaman verifikasi untuk mengaktifkan akun dan melanjutkan proses masuk.",
  "123456",
  ),
  "email-invite-preview.html": emailHtml(
    "Akun Anda siap digunakan",
    "Admin telah menyiapkan akun Anda. Masuk dengan email dan password sementara yang diberikan Admin. Verifikasi email dengan kode OTP, lalu buat password baru sebelum menggunakan aplikasi.",
  ),
  "email-reset-preview.html": emailHtml(
    "Password sementara telah diatur ulang",
    "Admin telah mengatur ulang password sementara akun Anda. Semua sesi lama dicabut. Minta password sementara dari Admin melalui kanal yang aman; setelah masuk, Anda wajib membuat password baru.",
  ),
};
for (const [name, html] of Object.entries(previews)) {
  const output = resolve(directory, name);
  writeFileSync(output, html, "utf8");
  console.log(output);
}
