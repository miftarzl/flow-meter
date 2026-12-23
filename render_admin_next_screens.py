from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).parent / 'design_assets'
OUT.mkdir(exist_ok=True)
FONT = 'C:/Windows/Fonts/segoeui.ttf'
BOLD = 'C:/Windows/Fonts/segoeuib.ttf'
INK, MUTED, TEAL, LINE = '#173348', '#68818b', '#087f8c', '#d9e5e9'

def desktop(active, title, subtitle):
    im = Image.new('RGB', (1440, 900), '#f3f6f7')
    d = ImageDraw.Draw(im)
    def text(x, y, value, size=15, color=INK, bold=False):
        d.text((x, y), value, font=ImageFont.truetype(BOLD if bold else FONT, size), fill=color)
    def box(x0, y0, x1, y1, fill='#ffffff', outline=None, r=9):
        d.rounded_rectangle((x0, y0, x1, y1), radius=r, fill=fill, outline=outline)
    d.rectangle((0,0,226,900),fill='#112d3c')
    text(24,25,'AQUA / FLOW',22,'#ffffff',True)
    text(24,57,'Konsol operasional',12,'#a9c4ce')
    labels=['Ringkasan','Pelanggan','Meter & gateway','Alarm','Tagihan & pembayaran','Persetujuan hapus','Admin & hak akses','Laporan','Panduan pengguna']
    for i,label in enumerate(labels):
        y=121+i*52
        if label==active: box(12,y-7,214,y+34,'#1d6b7c',r=7)
        text(26,y,label,15,'#ffffff' if label==active else '#c2d3da',label==active)
    text(260,28,title,29,bold=True)
    text(260,69,subtitle,14,MUTED)
    return im,d,text,box

im,d,t,b=desktop('Pelanggan','Tambah pelanggan','Buat akses aplikasi untuk pelanggan yang sudah terdaftar di layanan air')
b(260,112,1014,853)
t(283,133,'Identitas dan akses',20,bold=True)
t(283,165,'Akun dibuat Admin. Pelanggan harus verifikasi email dan mengganti sandi saat login pertama.',14,MUTED)
fields=[
    ('Nama pelanggan','Maya Putri',214),
    ('Nomor pelanggan PAM JAYA','P-08412',305),
    ('Email untuk OTP dan aktivasi','maya@contoh.id',396),
    ('Nomor meter','FM-20481',487),
    ('Wilayah layanan','Cempaka Putih  ·  Jakarta Pusat',578),
]
for label,value,y in fields:
    t(283,y,label,14,INK,True)
    b(283,y+29,991,y+79,'#f8fafb',LINE,7)
    t(301,y+42,value,15)
t(283,680,'Sandi sementara awal',14,INK,True)
b(283,709,991,759,'#f8fafb',LINE,7)
t(301,722,'Tentukan sandi sementara ••••••••••',15,MUTED)
b(283,785,622,832,TEAL,r=7)
t(386,799,'Buat & kirim undangan',15,'#ffffff',True)
b(641,785,991,832,'#ffffff',LINE,7)
t(792,799,'Batal',15,INK,True)
b(1032,112,1404,418)
t(1054,132,'Sebelum disimpan',18,bold=True)
checks=[('01','Nomor pelanggan valid','Cocokkan dengan data pelanggan resmi.'),('02','Meter belum dipakai akun lain','Satu meter terhubung ke satu akun aktif.'),('03','Email siap menerima OTP','Undangan dan verifikasi memakai email ini.')]
for i,(num,head,desc) in enumerate(checks):
    y=191+i*70
    t(1054,y,num,13,TEAL,True); t(1090,y,head,14,INK,True)
    t(1090,y+24,desc,12,MUTED)
b(1032,436,1404,660,'#eaf5f6')
t(1054,456,'Alur aktivasi',18,TEAL,True)
for i,s in enumerate(['1. Admin membuat akun dan sandi sementara.','2. Sistem mengirim tautan verifikasi email.','3. Pelanggan login dengan OTP email.','4. Pelanggan wajib mengganti sandi.']): t(1054,505+i*34,s,13)
t(1032,695,'Sandi sementara tidak dikirim di email.',13,MUTED)
t(1032,719,'Tindakan ini dicatat di audit log.',13,MUTED)
im.save(OUT/'admin-tambah-pelanggan.png')

im,d,t,b=desktop('Tagihan & pembayaran','Detail transaksi TRX-12090','DEMO · Bima House · tagihan Desember 2026')
b(1241,28,1404,70,'#ffffff',LINE,7); t(1264,39,'Kembali ke daftar',14,INK,True)
b(260,113,1404,200,'#eaf5f6')
t(281,130,'SIMULASI / DEMO',15,TEAL,True)
t(281,160,'Inquiry dan callback provider resmi belum terhubung. Nominal dan status di layar ini hanya data contoh.',14)
b(260,219,811,531)
t(282,238,'Ringkasan transaksi',19,bold=True)
rows=[('ID transaksi','TRX-12090'),('Pelanggan','Bima House · P-08413'),('Periode','Desember 2026'),('Dibuat','22 Des 2026, 09.14 WIB'),('Status','Menunggu pembayaran')]
for i,(lab,val) in enumerate(rows):
    y=288+i*45; t(282,y,lab,14,MUTED); t(497,y,val,14,'#a75a18' if i==4 else INK,i==4)
b(829,219,1404,531)
t(851,238,'Nominal contoh',19,bold=True)
amounts=[('Pokok tagihan DEMO','Rp 88.700'),('Denda DEMO','Rp 0'),('Biaya kanal DEMO','Rp 2.500')]
for i,(lab,val) in enumerate(amounts):
    y=290+i*53; t(851,y,lab,14,MUTED); t(1250,y,val,14,INK,True)
d.line((851,454,1382,454),fill=LINE,width=1)
t(851,475,'Total DEMO',16,INK,True); t(1224,469,'Rp 91.200',21,INK,True)
b(260,549,1404,853)
t(282,570,'Kronologi dan rekonsiliasi',19,bold=True)
events=[('09.14','Inquiry simulasi dibuat','Nominal contoh diterima dari sandbox.'),('09.15','Instruksi pembayaran dibuat','Menunggu penyelesaian dari kanal pembayaran.'),('—','Callback belum diterima','Status lunas hanya berubah setelah callback valid.')]
for i,(when,head,desc) in enumerate(events):
    y=625+i*58
    t(282,y,when,14,TEAL,True); t(352,y,head,14,INK,True); t(746,y,desc,13,MUTED)
    d.line((282,y+42,1382,y+42),fill=LINE,width=1)
t(282,815,'Admin dapat meminta sinkronisasi status; admin tidak dapat menandai lunas secara manual.',13,MUTED)
im.save(OUT/'admin-detail-transaksi.png')

im=Image.new('RGB',(1440,900),'#f3f6f7'); d=ImageDraw.Draw(im)
def tx(x,y,s,n=16,c=INK,bold=False): d.text((x,y),s,font=ImageFont.truetype(BOLD if bold else FONT,n),fill=c)
def bx(x0,y0,x1,y1,fill='#ffffff',outline=None): d.rounded_rectangle((x0,y0,x1,y1),radius=10,fill=fill,outline=outline)
tx(64,51,'AQUA / FLOW',20,TEAL,True); tx(64,92,'Peta layar untuk presentasi',32,INK,True)
tx(64,140,'Mulai dari layar utama setiap area. Halaman berlabel ARSIP bukan bagian dari alur demo.',16,MUTED)
sections=[
    ('01','ADMIN · OPERASIONAL','Admin Dashboard → Ringkasan operasional → Daftar pelanggan → Reset sandi pelanggan',
     'Meter & Alarm → Admin — Detail Meter → Admin — Detail Alarm'),
    ('02','ADMIN · AKUN & PEMBAYARAN','Admin — Tambah Pelanggan · Admin — Transaksi → Admin — Detail Transaksi',
     'Persetujuan Hapus · Role & Admin · Laporan · Panduan Admin'),
    ('03','PELANGGAN · MOBILE','User App · Pembayaran User · Profil & Reset User',
     'OTP Email User · Ganti Sandi Wajib · Auth & Password'),
    ('04','PANDUAN · WEB TERPISAH','Panduan Web Mandiri · Panduan Web - Artikel · Panduan Web - Mobile',
     'Panduan User di aplikasi hanya memuat petunjuk pelanggan.'),
]
for i,(num,head,line1,line2) in enumerate(sections):
    y=199+i*158
    bx(64,y,1376,y+139)
    bx(85,y+22,141,y+78,'#eaf5f6')
    tx(100,y+36,num,18,TEAL,True)
    tx(162,y+21,head,18,INK,True)
    tx(162,y+58,line1,15,INK)
    tx(162,y+89,line2,15,MUTED)
bx(64,850,1376,884,'#e8eef0')
tx(79,856,'Status desain: data transaksi berlabel DEMO; data meter diperbarui 1 kali sehari; prototype lintas page masih tahap penyambungan.',13,MUTED)
im.save(OUT/'peta-layar-presentasi.png')
for name in ['admin-tambah-pelanggan.png','admin-detail-transaksi.png','peta-layar-presentasi.png']:
    print(OUT/name)
