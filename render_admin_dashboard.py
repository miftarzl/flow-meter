from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

OUT = Path(__file__).parent / 'design_assets' / 'admin-dashboard-complete.png'
im = Image.new('RGB', (1440, 900), '#f3f6f7')
d = ImageDraw.Draw(im)
FONT = 'C:/Windows/Fonts/segoeui.ttf'
BOLD = 'C:/Windows/Fonts/segoeuib.ttf'
def f(n, bold=False): return ImageFont.truetype(BOLD if bold else FONT, n)
def text(x,y,s,n=15,c='#173348',bold=False): d.text((x,y),s,font=f(n,bold),fill=c)
def box(x0,y0,x1,y1,fill='#ffffff',r=10,outline=None): d.rounded_rectangle((x0,y0,x1,y1),radius=r,fill=fill,outline=outline)

d.rectangle((0,0,226,900),fill='#112d3c')
text(24,25,'AQUA / FLOW',22,'#ffffff',True)
text(24,57,'Konsol operasional',12,'#a9c4ce')
for i,label in enumerate(['Ringkasan','Pelanggan','Meter & gateway','Alarm','Tagihan & pembayaran','Persetujuan hapus','Admin & hak akses','Laporan','Panduan pengguna']):
    y=121+i*52
    if i==0: box(12,y-7,214,y+34,'#1d6b7c',7)
    text(26,y,label,15,'#ffffff' if i==0 else '#c2d3da',i==0)
text(260,28,'Ringkasan operasional',29,bold=True)
text(260,69,'Pemantauan harian PAM JAYA · Data terakhir 22 Des 2026, 06.00 WIB',14,'#67808c')
box(1212,28,1404,70,'#087f8c',7); text(1235,39,'Lihat laporan',15,'#ffffff',True)
metrics=[('Meter aktif','1.248','+12 bulan ini'),('Pembacaan diterima','98,4%','1.228 dari 1.248'),('Alarm terbuka','12','4 baterai rendah'),('Permintaan hapus','3','Menunggu persetujuan')]
for i,(lab,val,sub) in enumerate(metrics):
    x=260+i*288; box(x,112,x+270,226)
    text(x+18,130,lab,14,'#526d7b'); text(x+18,156,val,29,'#a94d13' if i==2 else '#173348',True); text(x+18,200,sub,12,'#6a8792')
box(260,246,1020,520); text(280,264,'Pemakaian air harian',19,bold=True)
text(280,292,'Total area terpantau · 7 hari terakhir · m³',13,'#66818c')
vals=[642,684,661,718,701,739,724]
for y in [340,390,440,490]: d.line((306,y,986,y),fill='#e1eaed',width=1)
pts=[]
for i,v in enumerate(vals):
    x=320+i*107; y=477-(v-620)*1.05; pts.append((x,y)); text(x-14,493,str(i+16)+' Des',11,'#718b95')
d.line(pts,fill='#087f8c',width=4,joint='curve')
for p,v in zip(pts,vals): d.ellipse((p[0]-4,p[1]-4,p[0]+4,p[1]+4),fill='#087f8c')
box(1038,246,1404,520); text(1058,264,'Kondisi perangkat',19,bold=True)
for j,(lab,num,col) in enumerate([('Normal','1.203','#147d67'),('Baterai rendah','24','#bd6a16'),('Tidak mengirim data','21','#b14b3b')]):
    y=321+j*64; d.ellipse((1059,y+3,1071,y+15),fill=col); text(1085,y,lab,15); text(1350,y,str(num),16,col,True)
box(260,540,1404,858); text(280,559,'Prioritas penanganan',19,bold=True)
text(280,590,'Meter / pelanggan',13,'#65808c',True); text(600,590,'Kondisi',13,'#65808c',True); text(945,590,'Terakhir diterima',13,'#65808c',True); text(1210,590,'Tindakan',13,'#65808c',True)
rows=[('FM-20481 · Maya Putri','Baterai 18% · perlu diganti','22 Des, 06.00','Lihat alarm'),('FM-20312 · Citra Office','Data belum masuk 2 hari','20 Des, 06.00','Periksa meter'),('P-08412 · Maya Putri','Permintaan hapus akun','22 Des, 08.12','Lihat alasan'),('FM-20477 · Bima House','Pembacaan harian tertunda','21 Des, 06.00','Lihat detail')]
for i,(a,b,c,e) in enumerate(rows):
    y=626+i*54; d.line((280,y-12,1383,y-12),fill='#e3ebee',width=1)
    text(280,y,a,14,bold=True); text(600,y,b,14,'#9b5119' if i<3 else '#173348'); text(945,y,c,14); text(1210,y,e+'  ›',14,'#087f8c',True)
OUT.parent.mkdir(exist_ok=True)
im.save(OUT)
print(OUT)
