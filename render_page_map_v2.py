from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path('D:/flow meter/design_assets/peta-layar-peran-v2.png')
image = Image.new('RGB', (1440, 900), '#f2f5f6')
draw = ImageDraw.Draw(image)
FONT = 'C:/Windows/Fonts/segoeui.ttf'
BOLD = 'C:/Windows/Fonts/segoeuib.ttf'

def label(x, y, value, size=17, color='#183247', bold=False):
    draw.text((x, y), value, font=ImageFont.truetype(BOLD if bold else FONT, size), fill=color)

def card(y, number, title, first, second):
    draw.rounded_rectangle((64, y, 1376, y + 112), radius=14, fill='#ffffff')
    draw.rounded_rectangle((85, y + 27, 143, y + 85), radius=12, fill='#e8f3f4')
    label(101, y + 42, number, 20, '#07818e', True)
    label(165, y + 17, title, 19, '#173348', True)
    label(165, y + 50, first, 15, '#173348')
    label(165, y + 78, second, 15, '#647f8b')

label(64, 48, 'AQUA / FLOW', 20, '#07818e', True)
label(64, 90, 'Peta layar menurut peran', 34, '#173348', True)
label(64, 142, 'Baca dari atas ke bawah. Nama kelompok sesuai dengan urutan halaman di Penpot.', 17, '#647f8b')

card(191, '01', 'PENGGUNA · APLIKASI MOBILE',
     'Login → verifikasi email → ganti sandi pertama → beranda dan pemakaian.',
     'Tagihan & pembayaran → kendala pembayaran → profil/reset sandi → panduan aplikasi.')
card(315, '02', 'PANDUAN WEB · TERPISAH DARI DASHBOARD',
     'Beranda panduan → artikel rinci → tampilan mobile.',
     'Pengguna hanya melihat panduan aplikasi; Admin dapat mengakses panduan Admin dan pengguna.')
card(439, '03', 'ADMIN · DASHBOARD WEB RESPONSIF',
     'Beranda/pelanggan & reset sandi → tambah pelanggan → meter/gateway → detail meter.',
     'Ringkasan meter/alarm → daftar/detail alarm → transaksi/detail → laporan → panduan.')
card(563, '04', 'SUPERADMIN · DASHBOARD WEB RESPONSIF',
     'Ringkasan → Admin & hak akses → tambah Admin → status undangan.',
     'Persetujuan hapus pelanggan → reset sandi Admin.')
card(687, '05', 'SISTEM & PROTOTYPE',
     'Keamanan login → kondisi data dan jaringan → alur klik.',
     'Prototype disambungkan setelah layar dan aturan tiap alur selesai ditinjau.')

draw.rounded_rectangle((64, 831, 1376, 880), radius=10, fill='#e5edef')
label(83, 846, 'Catatan: pembacaan meter diperbarui 1× sehari; nominal tagihan memakai data resmi hasil inquiry PAM JAYA.', 15, '#587480')
image.save(OUT)
print(OUT)
