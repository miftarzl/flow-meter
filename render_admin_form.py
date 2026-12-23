from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path('D:/flow meter/design_assets/admin-form-hak-akses.png')
F = 'C:/Windows/Fonts/segoeui.ttf'
B = 'C:/Windows/Fonts/segoeuib.ttf'
INK, MUT, TEAL, LINE = '#173348', '#66818c', '#087f8c', '#dce7ea'
im = Image.new('RGB', (1440, 900), '#f3f6f7')
d = ImageDraw.Draw(im)

def text(x, y, value, size=15, color=INK, bold=False):
    d.text((x, y), value, font=ImageFont.truetype(B if bold else F, size), fill=color)

def box(x1, y1, x2, y2, fill='#ffffff', outline=None):
    d.rounded_rectangle((x1, y1, x2, y2), 10, fill=fill, outline=outline)

def field(x, y, label, value, width=488):
    text(x, y, label, 14, INK, True)
    box(x, y+28, x+width, y+77, '#f8fafb', LINE)
    text(x+14, y+42, value, 14, MUT)

d.rectangle((0, 0, 226, 900), fill='#112d3c')
text(24, 25, 'AQUA / FLOW', 22, '#ffffff', True)
text(24, 57, 'Konsol operasional', 12, '#a9c4ce')
for i, item in enumerate(['Ringkasan', 'Pelanggan', 'Meter & gateway', 'Alarm', 'Tagihan & pembayaran', 'Persetujuan hapus', 'Admin & hak akses', 'Laporan', 'Panduan pengguna']):
    y=121+i*52
    if item == 'Admin & hak akses': box(12,y-7,214,y+34,'#1d6b7c')
    text(26,y,item,15,'#ffffff' if item == 'Admin & hak akses' else '#c2d3da',item == 'Admin & hak akses')

text(260, 28, 'Tambah Admin', 29, INK, True)
text(260, 69, 'Buat akun pengelola dengan wilayah dan izin yang terukur', 14, MUT)
box(260, 112, 1404, 176, '#eaf5f6')
text(282, 133, 'Superadmin saja', 14, TEAL, True)
text(430, 133, 'Undangan aktivasi dikirim ke email. Admin memverifikasi email dan membuat sandi saat login pertama.', 14)

box(260, 200, 810, 771)
text(282, 224, 'Identitas dan cakupan', 19, INK, True)
field(282, 274, 'Nama lengkap', 'Contoh: Andi Saputra')
field(282, 370, 'Email kerja', 'andi@aqua.id')
field(282, 466, 'Role', 'Admin wilayah  v')
field(282, 562, 'Cakupan wilayah', 'Jakarta Pusat  v')
text(282, 668, 'Status awal', 14, INK, True)
box(282, 699, 466, 745, '#eaf5f6', LINE)
text(303, 712, 'Menunggu aktivasi', 13, TEAL, True)

box(834, 200, 1404, 771)
text(856, 224, 'Izin akses', 19, INK, True)
text(856, 255, 'Ikuti role, lalu sesuaikan izin yang diperlukan.', 13, MUT)
permissions = [
    ('Lihat ringkasan & laporan', 'Ringkasan pemakaian dan performa pembacaan', True),
    ('Kelola pelanggan', 'Buat, ubah, reset sandi, ajukan hapus', True),
    ('Lihat meter & gateway', 'Pantau flow harian dan kondisi perangkat', True),
    ('Tangani alarm', 'Acknowledge, beri catatan, dan selesaikan', True),
    ('Lihat tagihan & pembayaran', 'Pantau status provider dan rekonsiliasi', True),
    ('Kelola Admin dan role', 'Hanya Superadmin; tidak dapat didelegasikan', False),
]
for i, (name, desc, checked) in enumerate(permissions):
    y=304+i*69
    d.rounded_rectangle((856,y,878,y+22), 5, fill=TEAL if checked else '#ffffff', outline=TEAL if checked else LINE)
    if checked: text(861,y+1,'✓',15,'#ffffff',True)
    text(892,y-3,name,14,INK,True)
    text(892,y+20,desc,12,MUT)
    if i<5: d.line((856,y+52,1378,y+52),fill=LINE)

text(260, 806, 'Semua pembuatan akun dan perubahan permission dicatat dalam audit log.', 13, MUT)
box(1068, 799, 1204, 849, '#ffffff', LINE)
text(1114, 814, 'Batal', 14, INK, True)
box(1220, 799, 1404, 849, TEAL)
text(1250, 814, 'Kirim undangan', 14, '#ffffff', True)
im.save(OUT)
print(OUT)
