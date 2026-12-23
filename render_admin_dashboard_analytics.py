from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path('D:/flow meter/design_assets/admin-dashboard-analytics-v2.png')
W, H = 1440, 1600
im = Image.new('RGB', (W, H), '#f3f6f7')
d = ImageDraw.Draw(im)
FONT = 'C:/Windows/Fonts/segoeui.ttf'
BOLD = 'C:/Windows/Fonts/segoeuib.ttf'
NAVY = '#173348'
MUTED = '#637e8a'
TEAL = '#087f8c'
GREEN = '#15806d'
AMBER = '#a65b19'
RED = '#ad4e40'
LINE = '#e1e9ec'

def text(x, y, value, size=15, color=NAVY, bold=False):
    d.text((x, y), value, font=ImageFont.truetype(BOLD if bold else FONT, size), fill=color)

def box(x0, y0, x1, y1, fill='#ffffff', radius=10, outline=None):
    d.rounded_rectangle((x0, y0, x1, y1), radius, fill=fill, outline=outline)

def panel(x0, y0, x1, y1, title, sub=None):
    box(x0, y0, x1, y1)
    text(x0+20, y0+16, title, 18, NAVY, True)
    if sub: text(x0+20, y0+45, sub, 12, MUTED)

def hbar(x, y, width, pct, fill, back='#e9eff1', height=12):
    box(x, y, x+width, y+height, back, 6)
    box(x, y, x+max(4,int(width*pct)), y+height, fill, 6)

# Navigation and common filter bar.
d.rectangle((0,0,226,H),fill='#112d3c')
text(24,25,'AQUA / FLOW',22,'#ffffff',True)
text(24,57,'Konsol operasional',12,'#a9c4ce')
nav=['Ringkasan','Pelanggan','Meter & gateway','Alarm','Tagihan & pembayaran','Persetujuan hapus','Admin & hak akses','Laporan','Panduan pengguna']
for i,lab in enumerate(nav):
    y=121+i*52
    if i==0: box(12,y-7,214,y+34,'#1d6b7c',7)
    text(26,y,lab,15,'#ffffff' if i==0 else '#c2d3da',i==0)
text(260,24,'Ringkasan operasional',29,NAVY,True)
text(260,65,'Data harian perangkat dan pembayaran · Diperbarui 22 Des 2026, 06.00 WIB',14,MUTED)
box(1124,27,1404,69,'#e7f1f3',7)
text(1142,38,'DEMO · Semua wilayah · 7 hari',13,TEAL,True)

# At-a-glance metrics, each reported once.
metrics=[('Meter aktif','1.248','dari 1.269 terpasang',NAVY),
         ('Pembacaan diterima','98,4%','1.228 dari 1.248 meter',NAVY),
         ('Baterai perlu perhatian','45','24 rendah · 21 kritis',AMBER),
         ('Alarm terbuka','12','5 belum ditangani',RED)]
for i,(lab,val,sub,col) in enumerate(metrics):
    x=260+i*288
    box(x,105,x+270,218)
    text(x+18,124,lab,13,MUTED)
    text(x+18,149,val,29,col,True)
    text(x+18,193,sub,12,MUTED)

# Seven-day daily consumption.
panel(260,238,1010,550,'Pemakaian air harian','Total seluruh meter terbaca · m³ · 16–22 Des')
usage=[642,684,661,718,701,739,724]
gx0,gx1,gy0,gy1=315,972,321,489
for v in [600,650,700,750]:
    yy=gy1-(v-600)/(760-600)*(gy1-gy0)
    d.line((gx0,yy,gx1,yy),fill=LINE,width=1)
    text(277,int(yy)-9,str(v),11,MUTED)
pts=[]
for i,v in enumerate(usage):
    x=gx0+17+i*103
    y=gy1-(v-600)/(760-600)*(gy1-gy0)
    pts.append((x,y))
    text(x-16,504,str(16+i)+' Des',11,MUTED)
d.line(pts,fill=TEAL,width=4,joint='curve')
for x,y in pts: d.ellipse((x-4,y-4,x+4,y+4),fill=TEAL)
text(853,264,'724 m³',19,TEAL,True)

# Delivery success is a discrete daily bar chart.
panel(1028,238,1404,550,'Keberhasilan pembacaan','Rasio meter yang mengirim data harian')
rates=[96.8,97.5,98.1,97.3,98.6,98.0,98.4]
for i,v in enumerate(rates):
    x=1060+i*46
    bh=int((v-94)*31)
    d.rounded_rectangle((x,474-bh,x+25,474),5,fill=TEAL if i==6 else '#9ccbd0')
    text(x-4,485,str(16+i),11,MUTED)
text(1051,517,'Tanggal Desember',11,MUTED)
text(1302,505,'98,4%',18,TEAL,True)

# Device and alarm diagnostics.
panel(260,570,626,892,'Kondisi baterai','Kelompok meter menurut telemetri terakhir')
battery=[('Normal','1.203',1203/1248,GREEN),('Rendah','24',24/1248,AMBER),('Kritis','21',21/1248,RED)]
for i,(lab,val,pct,col) in enumerate(battery):
    y=647+i*66
    text(282,y,lab,14,NAVY)
    text(545,y,val,14,col,True)
    hbar(282,y+27,306,pct,col)
text(282,851,'Buka daftar baterai rendah  ›',13,TEAL,True)

panel(644,570,1010,892,'Alarm aktif menurut jenis','Total 12 alarm terbuka')
alarms=[('Baterai rendah',5,AMBER),('Data tidak masuk',4,RED),('Pipa kosong',3,TEAL)]
for i,(lab,val,col) in enumerate(alarms):
    y=650+i*62
    text(666,y,lab,14)
    text(965,y,str(val),14,col,True)
    hbar(666,y+26,302,val/12,col)
text(666,851,'Lihat daftar alarm  ›',13,TEAL,True)

panel(1028,570,1404,892,'Keterlambatan data','Perangkat menurut waktu sinkronisasi')
fresh=[('Tepat waktu',1228,GREEN),('Terlambat 1 hari',11,AMBER),('≥ 2 hari',9,RED)]
for i,(lab,val,col) in enumerate(fresh):
    y=650+i*64
    text(1050,y,lab,14)
    text(1348,y,str(val),14,col,True)
    hbar(1050,y+27,315,val/1248,col)
text(1050,851,'Periksa meter yang terlambat  ›',13,TEAL,True)

# Payment throughput and the reconciliation queue.
panel(260,912,820,1226,'Pembayaran 7 hari','Jumlah transaksi per hari · status otomatis provider')
text(282,975,'Berhasil',12,GREEN,True); text(363,975,'Pending',12,AMBER,True); text(442,975,'Gagal',12,RED,True)
paid=[10,12,11,14,13,12,11]; pending=[1,1,0,1,2,1,1]; failed=[0,0,1,0,0,1,0]
for i in range(7):
    x=294+i*69; bottom=1157
    for val,col in [(paid[i],GREEN),(pending[i],AMBER),(failed[i],RED)]:
        h=val*9
        if h: d.rectangle((x,bottom-h,x+30,bottom),fill=col); bottom-=h
    text(x-4,1170,str(16+i)+' Des',11,MUTED)
text(282,1201,'Status lunas hanya dari konfirmasi provider.',12,MUTED)

panel(838,912,1404,1226,'Pembayaran & rekonsiliasi','Antrean yang perlu dipantau · periode 7 hari')
payrows=[('Berhasil','83','Terkonfirmasi provider',GREEN),
         ('Pending','7','Tunggu callback / inquiry',AMBER),
         ('Perlu sinkronisasi','2','Dana terdebit, status belum final',RED)]
for i,(lab,val,sub,col) in enumerate(payrows):
    y=986+i*66
    d.line((860,y-10,1382,y-10),fill=LINE,width=1)
    text(860,y,lab,14,NAVY,True)
    text(860,y+25,sub,12,MUTED)
    text(1350,y,str(val),22,col,True)
text(860,1190,'Lihat antrean rekonsiliasi  ›',13,TEAL,True)

# One action table for the most important exceptions.
panel(260,1246,1404,1566,'Prioritas penanganan','Urut berdasarkan risiko operasional; buka detail untuk tindak lanjut')
headers=[(282,'Meter / pelanggan'),(600,'Kondisi'),(956,'Terakhir diterima'),(1231,'Tindakan')]
for x,lab in headers: text(x,1322,lab,12,MUTED,True)
rows=[('FM-20481 · Maya Putri','Baterai kritis · 18%','22 Des, 06.00','Lihat alarm',RED),
      ('FM-20312 · Citra Office','Data tidak masuk 2 hari','20 Des, 06.00','Periksa meter',AMBER),
      ('FM-20477 · Bima House','Pembacaan harian tertunda','21 Des, 06.00','Lihat detail',AMBER),
      ('TRX-DEMO-24012','Status pembayaran perlu sinkron','22 Des, 09.15','Lihat transaksi',RED)]
for i,(a,b,c,act,col) in enumerate(rows):
    y=1359+i*48
    d.line((282,y-12,1382,y-12),fill=LINE,width=1)
    text(282,y,a,13,NAVY,True)
    text(600,y,b,13,col)
    text(956,y,c,13)
    text(1231,y,act+'  ›',13,TEAL,True)

im.save(OUT)
print(OUT)
