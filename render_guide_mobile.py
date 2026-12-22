from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).parent / "design_assets"
OUT.mkdir(exist_ok=True)
NAVY = "#123b4a"
TEAL = "#087f8c"
INK = "#173043"
MUTED = "#607985"
BG = "#f8faf9"
FONT = r"C:\Windows\Fonts\segoeui.ttf"
BOLD = r"C:\Windows\Fonts\segoeuib.ttf"


def make_canvas():
    image = Image.new("RGB", (390, 844), BG)
    return image, ImageDraw.Draw(image)


def text(draw, xy, value, size=14, color=INK, bold=False):
    draw.text(xy, value, font=ImageFont.truetype(BOLD if bold else FONT, size), fill=color)


def box(draw, xy, fill, outline=None, radius=0):
    draw.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline)


im, d = make_canvas()
box(d, (0, 0, 390, 225), NAVY)
text(d, (24, 22), "AQUA / FLOW", 16, "#ffffff", True)
for yy in (28, 35, 42):
    d.line((342, yy, 360, yy), fill="#ffffff", width=2)
text(d, (24, 75), "PANDUAN PELANGGAN", 11, "#8bd1ce", True)
text(d, (24, 103), "Ada yang bisa kami bantu?", 22, "#ffffff", True)
text(d, (24, 140), "Cari langkah untuk menggunakan aplikasi.", 13, "#d3e5e8")
box(d, (24, 176, 366, 224), "#ffffff", radius=9)
text(d, (42, 188), "Cari panduan atau masalah", 14, "#6c818b")
text(d, (24, 247), "Mulai dari sini", 21, NAVY, True)
text(d, (24, 280), "Pilih topik yang ingin dipelajari.", 13, MUTED)
cards = [
    ("01", "Masuk pertama kali", "OTP email dan ganti kata sandi"),
    ("02", "Pemakaian air", "Baca angka meter dan riwayat harian"),
    ("03", "Tagihan & pembayaran", "Bayar otomatis, cek status transaksi"),
    ("04", "Profil & bantuan", "Kelola akun dan cari solusi"),
]
for i, (num, title, desc) in enumerate(cards):
    y = 321 + i * 91
    box(d, (24, y, 366, y + 76), "#ffffff", "#dce6e8", 10)
    box(d, (40, y + 16, 82, y + 58), "#e9f5f4", radius=10)
    text(d, (50, y + 25), num, 15, TEAL, True)
    text(d, (98, y + 14), title, 16, INK, True)
    text(d, (98, y + 41), desc, 12, MUTED)
    text(d, (342, y + 22), "›", 22, TEAL)
text(d, (24, 700), "Sering dicari", 19, NAVY, True)
text(d, (24, 733), "Pembayaran masih pending?  →", 14, TEAL, True)
text(d, (24, 765), "Kenapa data hari ini belum muncul?  →", 13, TEAL)
box(d, (0, 810, 390, 844), "#ffffff")
text(d, (24, 817), "← Kembali ke aplikasi", 12, TEAL, True)
im.save(OUT / "panduan-mobile-beranda.png")

im, d = make_canvas()
box(d, (0, 0, 390, 64), "#ffffff")
d.line((0, 64, 390, 64), fill="#dce5e8")
for yy in (23, 31, 39):
    d.line((22, yy, 42, yy), fill=NAVY, width=2)
text(d, (68, 21), "AQUA / FLOW", 16, NAVY, True)
d.ellipse((340, 21, 354, 35), outline=TEAL, width=2)
d.line((351, 33, 360, 42), fill=TEAL, width=2)
text(d, (24, 81), "‹  Tagihan & pembayaran", 13, TEAL, True)
text(d, (24, 113), "Pembayaran masih", 25, NAVY, True)
text(d, (24, 145), "pending?", 25, NAVY, True)
text(d, (24, 185), "Diperbarui 22 Des 2026 · Aplikasi v1.0", 12, MUTED)
box(d, (24, 226, 366, 313), "#e8f5f4", radius=10)
text(d, (40, 240), "Yang perlu dilakukan", 14, TEAL, True)
text(d, (40, 266), "Periksa status transaksi sebelum", 14, "#365867")
text(d, (40, 287), "mencoba pembayaran ulang.", 14, "#365867")
steps = [
    ("1", "Buka Riwayat pembayaran", "Pilih transaksi sesuai nomor referensi."),
    ("2", "Periksa status terbaru", "Status pending sedang diproses provider."),
    ("3", "Muat ulang setelah beberapa saat", "Jangan bayar ulang saat masih pending."),
    ("4", "Hubungi bantuan bila terdebet", "Sertakan referensi, jangan kirim OTP."),
]
for i, (num, title, desc) in enumerate(steps):
    y = 336 + i * 93
    box(d, (24, y, 54, y + 30), "#e5f2f1", radius=15)
    text(d, (34, y + 5), num, 14, TEAL, True)
    text(d, (68, y - 3), title, 15, INK, True)
    text(d, (68, y + 22), desc, 12, MUTED)
    d.line((68, y + 61, 366, y + 61), fill="#dce5e8")
box(d, (24, 719, 366, 785), "#fff8e8", radius=9)
text(d, (40, 730), "Jika status gagal atau kedaluwarsa", 13, "#805c22", True)
text(d, (40, 752), "Mulai ulang dari tagihan setelah aman.", 12, "#685d48")
box(d, (0, 802, 390, 844), "#ffffff")
d.line((0, 802, 390, 802), fill="#dce5e8")
text(d, (24, 814), "← Kembali ke panduan", 13, TEAL, True)
text(d, (276, 815), "Artikel terkait →", 12, TEAL)
im.save(OUT / "panduan-mobile-pending.png")
