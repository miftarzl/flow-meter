from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).parent / 'design_assets'
OUT.mkdir(exist_ok=True)
FONT='C:/Windows/Fonts/segoeui.ttf'; BOLD='C:/Windows/Fonts/segoeuib.ttf'

def screen(active,title,subtitle):
    im=Image.new('RGB',(1440,900),'#f3f6f7'); d=ImageDraw.Draw(im)
    def t(x,y,s,n=15,color='#173348',bold=False): d.text((x,y),s,font=ImageFont.truetype(BOLD if bold else FONT,n),fill=color)
    def b(x0,y0,x1,y1,fill='#ffffff',r=9,outline=None): d.rounded_rectangle((x0,y0,x1,y1),radius=r,fill=fill,outline=outline)
    d.rectangle((0,0,226,900),fill='#112d3c')
    t(24,25,'AQUA / FLOW',22,'#ffffff',True); t(24,57,'Konsol operasional',12,'#a9c4ce')
    for i,label in enumerate(['Ringkasan','Pelanggan','Meter & gateway','Alarm','Tagihan & pembayaran','Persetujuan hapus','Admin & hak akses','Laporan','Panduan pengguna']):
        y=121+i*52
        if label==active: b(12,y-7,214,y+34,'#1d6b7c',7)
        t(26,y,label,15,'#ffffff' if label==active else '#c2d3da',label==active)
    t(260,28,title,29,bold=True); t(260,69,subtitle,14,'#67808c')
    return im,d,t,b

# Detail meter, separate from existing list page.
im,d,t,b=screen('Meter & gateway','Detail meter FM-20481','Maya Putri · P-08412 · Area Cempaka Putih')
b(1269,28,1404,70,'#ffffff',7,'#c6d7dd'); t(1295,39,'Kembali',15,bold=True)
for i,(lab,val,sub) in enumerate([('Status perangkat','Aktif','Terhubung ke gateway'),('Baterai','18%','Perlu penggantian'),('Pembacaan terakhir','22 Des, 06.00','Jadwal: 1 kali per hari'),('Total kumulatif','752,01 m³','Sumber: meter')]):
    x=260+i*288; b(x,113,x+270,229); t(x+18,129,lab,13,'#66818c'); t(x+18,157,val,24,'#a75a18' if i==1 else '#173348',True); t(x+18,199,sub,12,'#65808c')
b(260,247,1020,562); t(281,265,'Riwayat pemakaian harian',19,bold=True); t(281,294,'7 hari terakhir · m³ · data diperbarui 22 Des 2026, 06.00 WIB',13,'#67818d')
vals=[0.72,0.86,0.81,0.93,0.75,0.88,0.82]
for y in [352,403,454,505]: d.line((306,y,985,y),fill='#e2ebee',width=1)
pts=[]
for i,v in enumerate(vals):
    x=320+107*i; y=505-(v-.6)*280; pts.append((x,y)); t(x-13,519,str(i+16)+' Des',11,'#718b95')
d.line(pts,fill='#087f8c',width=4)
for x,y in pts: d.ellipse((x-4,y-4,x+4,y+4),fill='#087f8c')
b(1038,247,1404,562); t(1058,265,'Informasi perangkat',19,bold=True)
for i,(lab,val) in enumerate([('Nomor seri','24043003000018'),('Tipe','Ultrasonic household'),('Gateway','GW-017 / online'),('Komunikasi','LoRaWAN'),('Sinkronisasi','22 Des 2026, 06.00')]):
    y=312+i*44; t(1058,y,lab,13,'#66818c'); t(1193,y,val,13,bold=True)
b(260,580,1404,856); t(281,599,'Alarm dan tindakan',19,bold=True)
t(281,641,'22 Des, 06.02',14,'#66818c'); t(471,641,'Baterai rendah · 18%',15,'#a75a18',True); t(1033,641,'Terbuka',14,'#a75a18',True); t(1197,641,'Lihat alarm ›',14,'#087f8c',True)
d.line((281,678,1383,678),fill='#e2ebee',width=1)
t(281,699,'20 Des, 06.00',14,'#66818c'); t(471,699,'Pembacaan tertunda · sudah pulih',15); t(1033,699,'Selesai',14,'#0b8068',True)
d.line((281,737,1383,737),fill='#e2ebee',width=1)
t(281,761,'Data meter ditampilkan sekali sehari. Nilai hari ini tidak diperbarui per menit.',13,'#66818c')
im.save(OUT/'admin-detail-meter.png')

# Dedicated alarm investigation and action screen.
im,d,t,b=screen('Alarm','Alarm baterai rendah','AL-24012 · FM-20481 · dibuka 22 Des 2026, 06.02 WIB')
b(1240,28,1404,70,'#ffffff',7,'#c6d7dd'); t(1268,39,'Kembali ke alarm',14,bold=True)
b(260,111,1404,222); t(281,129,'Prioritas: tinggi',15,'#aa571a',True)
t(281,165,'Baterai meter 18% · Maya Putri · Area Cempaka Putih',21,bold=True)
t(281,197,'Pembacaan terakhir 22 Des, 06.00 WIB · Gateway online',13,'#67818d')
b(260,240,848,689); t(282,259,'Kronologi',19,bold=True)
events=[('22 Des, 06.02','Alarm dibuat otomatis','Baterai turun di bawah ambang 20%.'),('22 Des, 06.05','Notifikasi ke Admin wilayah','Dikirim ke tim operasi Cempaka Putih.'),('22 Des, 08.14','Menunggu tindak lanjut','Belum ada petugas yang mengambil alarm.')]
for i,(when,name,desc) in enumerate(events):
    y=317+i*111; d.ellipse((286,y+3,297,y+14),fill='#087f8c'); t(315,y,when,13,'#67818d'); t(315,y+27,name,15,bold=True); t(315,y+52,desc,13,'#587481')
    if i<2: d.line((291,y+17,291,y+104),fill='#d6e5e9',width=2)
b(866,240,1404,689); t(887,259,'Tindak lanjut',19,bold=True)
t(887,313,'Status saat ini',14,'#66818c'); t(887,340,'Terbuka',20,'#aa571a',True)
t(887,394,'Catatan penanganan',14,bold=True); b(887,424,1383,511,'#f8fafb',7,'#c9dae0'); t(904,441,'Contoh: jadwalkan penggantian baterai',13,'#8198a1')
b(887,536,1127,583,'#087f8c',7); t(923,550,'Ambil alarm',15,'#ffffff',True)
b(1143,536,1383,583,'#ffffff',7,'#bdd1d8'); t(1217,550,'Tunda',15,bold=True)
t(887,612,'Setelah tindakan selesai, ubah status ke Selesai',13,'#66818c'); t(887,636,'dengan catatan wajib untuk audit log.',13,'#66818c')
b(260,707,1404,856); t(281,726,'Aturan alarm',17,bold=True)
t(281,764,'Ambang baterai: 20% · Notifikasi hanya ke Admin sesuai wilayah perangkat.',14)
t(281,792,'Perubahan status menyimpan nama petugas, waktu, dan catatan. Alarm serupa tidak dibuat ganda.',14,'#66818c')
im.save(OUT/'admin-detail-alarm.png')

# Admin payment monitoring is distinct from the customer payment checkout.
im,d,t,b=screen('Tagihan & pembayaran','Pemantauan transaksi','Contoh data DEMO · status resmi berasal dari provider pembayaran')
b(260,112,1404,195,'#eaf5f6',8); t(281,128,'Mode simulasi',16,'#087f8c',True)
t(281,158,'Koneksi inquiry dan callback PAM JAYA belum aktif. Nominal berikut hanya contoh untuk validasi tampilan.',14)
for i,(lab,val) in enumerate([('Transaksi hari ini','24'),('Berhasil','18'),('Menunggu','4'),('Perlu rekonsiliasi','2')]):
    x=260+i*288; b(x,213,x+270,310); t(x+18,230,lab,13,'#66818c'); t(x+18,255,val,27,'#a75a18' if i>1 else '#173348',True)
b(260,328,1404,856); t(281,347,'Daftar transaksi · DEMO',19,bold=True)
b(281,391,725,432,'#f8fafb',7,'#cbdde2'); t(297,401,'Cari ID transaksi atau pelanggan',13,'#8299a2')
b(1156,391,1383,432,'#ffffff',7,'#cbdde2'); t(1171,401,'Filter tanggal & status',13)
for x,s in [(281,'Transaksi'),(514,'Pelanggan'),(726,'Periode'),(896,'Nominal DEMO'),(1085,'Status'),(1244,'Tindakan')]: t(x,459,s,13,'#66818c',True)
rows=[('TRX-12091','Maya Putri','Des 2026','Rp 84.500','Berhasil','Lihat detail'),('TRX-12090','Bima House','Des 2026','Rp 91.200','Menunggu','Cek status'),('TRX-12088','Dewi Pratama','Nov 2026','Rp 78.000','Perlu cek','Rekonsiliasi'),('TRX-12081','Rafi Nugraha','Nov 2026','Rp 102.400','Berhasil','Lihat detail'),('TRX-12076','Citra Office','Nov 2026','Rp 156.000','Gagal','Lihat alasan')]
for i,row in enumerate(rows):
    y=503+i*62; d.line((281,y-11,1383,y-11),fill='#e2ebee',width=1)
    for j,(x,s) in enumerate(zip([281,514,726,896,1085,1244],row)):
        col='#a75a18' if j==4 and s not in ('Berhasil',) else '#0b8068' if j==4 else '#087f8c' if j==5 else '#173348'
        t(x,y,s,14,col,j in (0,4,5))
t(281,825,'Admin hanya melihat status dan meminta sinkronisasi. Status lunas tidak dapat diubah manual.',13,'#66818c')
im.save(OUT/'admin-pemantauan-transaksi.png')
for name in ['admin-detail-meter.png','admin-detail-alarm.png','admin-pemantauan-transaksi.png']: print(OUT/name)
