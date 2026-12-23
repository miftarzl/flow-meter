from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

BASE = Path(__file__).parent / 'design_assets'
BASE.mkdir(exist_ok=True)
FONT = 'C:/Windows/Fonts/segoeui.ttf'
BOLD = 'C:/Windows/Fonts/segoeuib.ttf'

def make(active, title, subtitle):
    im = Image.new('RGB', (1440, 900), '#f3f6f7')
    d = ImageDraw.Draw(im)
    def t(x, y, s, n=15, color='#173348', bold=False):
        d.text((x,y),s,font=ImageFont.truetype(BOLD if bold else FONT,n),fill=color)
    def box(x0,y0,x1,y1,fill='#ffffff',r=9,outline=None):
        d.rounded_rectangle((x0,y0,x1,y1),radius=r,fill=fill,outline=outline)
    d.rectangle((0,0,226,900),fill='#112d3c')
    t(24,25,'AQUA / FLOW',22,'#ffffff',True); t(24,57,'Konsol operasional',12,'#a9c4ce')
    labels=['Ringkasan','Pelanggan','Meter & gateway','Alarm','Tagihan & pembayaran','Persetujuan hapus','Admin & hak akses','Laporan','Panduan pengguna']
    for i,label in enumerate(labels):
        y=121+i*52
        if label==active: box(12,y-7,214,y+34,'#1d6b7c',7)
        t(26,y,label,15,'#ffffff' if label==active else '#c2d3da',label==active)
    t(260,28,title,29,bold=True); t(260,69,subtitle,14,'#67808c')
    return im,d,t,box

im,d,t,box=make('Pelanggan','Pelanggan','Kelola akun, identitas meter, dan tindakan keamanan')
box(1210,28,1404,70,'#087f8c',7); t(1228,39,'Tambah pelanggan',15,'#ffffff',True)
for i,(lab,val) in enumerate([('Total pelanggan','1.248'),('Akun aktif','1.221'),('Menunggu verifikasi','27'),('Perlu tindak lanjut','12')]):
    x=260+i*288; box(x,111,x+270,216); t(x+18,130,lab,14,'#5f7985'); t(x+18,158,val,28,'#aa5b1c' if i>1 else '#173348',True)
box(260,236,1404,806); t(280,254,'Daftar pelanggan',19,bold=True)
box(280,297,745,338,'#f7f9fa',7,'#d8e3e7'); t(296,306,'Cari nama, email, atau nomor pelanggan',13,'#78909a')
box(1191,297,1384,338,'#ffffff',7,'#cbdce2'); t(1208,307,'Filter wilayah & status',13)
headers=[(280,'Nama / nomor'),(515,'Email'),(788,'Meter'),(939,'Status'),(1075,'Tindakan')]
for x,s in headers: t(x,365,s,13,'#65808c',True)
rows=[('Maya Putri','P-08412','maya@contoh.id','FM-20481','Aktif'),('Bima House','P-08413','bima@contoh.id','FM-20477','Aktif'),('Citra Office','P-08414','citra@contoh.id','FM-20312','Perlu cek'),('Dewi Pratama','P-08415','dewi@contoh.id','FM-20314','Verifikasi'),('Rafi Nugraha','P-08416','rafi@contoh.id','FM-20496','Aktif')]
for i,(name,num,email,meter,status) in enumerate(rows):
    y=404+i*73
    d.line((280,y-14,1384,y-14),fill='#e1eaed',width=1)
    t(280,y,name,15,bold=True); t(280,y+23,num,12,'#66818c')
    t(515,y+10,email,14); t(788,y+10,meter,14)
    t(939,y+10,status,14,'#aa5b1c' if status!='Aktif' else '#0b8068',True)
    t(1075,y+10,'Detail',14,'#087f8c',True); t(1139,y+10,'Reset sandi',14,'#087f8c',True); t(1260,y+10,'Ajukan hapus',13,'#ae503d',True)
d.line((280,755,1384,755),fill='#e1eaed',width=1)
t(280,774,'Menampilkan 5 dari 1.248 pelanggan',13,'#68838e'); t(1323,774,'1 / 250',13,'#68838e')
im.save(BASE/'admin-pelanggan-lengkap.png')

im,d,t,box=make('Pelanggan','Reset sandi pelanggan','Tindakan admin untuk akun Maya Putri · P-08412')
box(260,119,1404,214); t(281,137,'Identitas pelanggan',17,bold=True)
t(281,173,'Maya Putri',15,bold=True); t(520,173,'maya@contoh.id',15); t(825,173,'Meter FM-20481',15); t(1125,173,'Status: Aktif',15,'#0b8068',True)
box(467,240,1197,805); t(500,268,'Atur sandi sementara',24,bold=True)
t(500,312,'Pelanggan akan diminta mengganti sandi saat login berikutnya.',15,'#597581')
t(500,360,'Sandi sementara',14,bold=True); box(500,389,1164,439,'#f9fbfc',7,'#c9dce2'); t(517,403,'Masukkan sandi sementara yang ditentukan admin',14,'#829aa4')
t(500,457,'Konfirmasi sandi sementara',14,bold=True); box(500,486,1164,536,'#f9fbfc',7,'#c9dce2'); t(517,500,'Ulangi sandi sementara',14,'#829aa4')
box(500,558,1164,637,'#eaf5f6',7); t(518,574,'Setelah reset',15,'#087f8c',True)
t(518,602,'Login dengan sandi sementara → verifikasi OTP email → wajib buat sandi baru.',14)
box(500,665,817,714,'#ffffff',7,'#bbd1d8'); t(620,680,'Batal',15,bold=True)
box(833,665,1164,714,'#087f8c',7); t(944,680,'Reset sandi',15,'#ffffff',True)
t(500,746,'Perubahan dicatat dalam audit log dan pemberitahuan dikirim ke email pelanggan.',13,'#67808c')
im.save(BASE/'admin-reset-sandi-detail.png')
print(BASE/'admin-pelanggan-lengkap.png')
print(BASE/'admin-reset-sandi-detail.png')
