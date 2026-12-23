from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
O=Path('D:/flow meter/design_assets');O.mkdir(exist_ok=True);F='C:/Windows/Fonts/segoeui.ttf';B='C:/Windows/Fonts/segoeuib.ttf'
ink='#173348';mut='#66818c';teal='#087f8c';orange='#aa5b1c';line='#dce7ea'
def base(active,title,sub):
 im=Image.new('RGB',(1440,900),'#f3f6f7');d=ImageDraw.Draw(im)
 def t(x,y,s,n=15,c=ink,b=False):d.text((x,y),s,font=ImageFont.truetype(B if b else F,n),fill=c)
 def bx(a,b,c,e,fill='#fff',outline=None):d.rounded_rectangle((a,b,c,e),10,fill=fill,outline=outline)
 d.rectangle((0,0,226,900),fill='#112d3c');t(24,25,'AQUA / FLOW',22,'#fff',1);t(24,57,'Konsol operasional',12,'#a9c4ce')
 for i,s in enumerate(['Ringkasan','Pelanggan','Meter & gateway','Alarm','Tagihan & pembayaran','Persetujuan hapus','Admin & hak akses','Laporan','Panduan pengguna']):
  y=121+i*52
  if s==active:bx(12,y-7,214,y+34,'#1d6b7c')
  t(26,y,s,15,'#fff' if s==active else '#c2d3da',s==active)
 t(260,28,title,29,b=True);t(260,69,sub,14,mut);return im,d,t,bx
im,d,t,bx=base('Alarm','Alarm','Pantau kondisi perangkat dan tindak lanjut alarm')
for i,(lab,val) in enumerate([('Total alarm','27'),('Terbuka','12'),('Prioritas tinggi','4'),('Selesai hari ini','11')]):
 x=260+i*288;bx(x,112,x+270,214);t(x+18,130,lab,13,mut);t(x+18,158,val,28,orange if i<3 else '#0b8068',1)
bx(260,235,1404,838);t(282,255,'Daftar alarm',19,b=True);bx(282,297,700,340,'#f8fafb',line);t(299,308,'Cari meter, pelanggan, atau alarm',13,mut);bx(760,297,1010,340,'#fff',line);t(780,308,'Filter level',13);bx(1190,297,1382,340,teal);t(1240,308,'Export',13,'#fff',1)
for x,s in [(282,'Alarm'),(505,'Meter / pelanggan'),(805,'Jenis'),(1010,'Waktu'),(1170,'Level'),(1285,'Status')]:t(x,374,s,12,mut,1)
rows=[('AL-24012','FM-20481 / Maya Putri','Baterai rendah','22 Des, 06.02','Tinggi','Terbuka'),('AL-24009','FM-20312 / Citra Office','Data tertunda','20 Des, 06.05','Sedang','Terbuka'),('AL-24006','FM-20477 / Bima House','Baterai rendah','18 Des, 06.00','Sedang','Selesai'),('AL-23998','FM-20314 / Dewi Pratama','Gateway offline','17 Des, 14.20','Tinggi','Selesai')]
for i,r in enumerate(rows):
 y=420+i*72;d.line((282,y-14,1382,y-14),fill=line);t(282,y,r[0],14,b=True);t(505,y,r[1],13);t(805,y,r[2],13);t(1010,y,r[3],13);t(1170,y,r[4],13,orange if r[4]=='Tinggi' else ink,1);t(1285,y,r[5],13,orange if r[5]=='Terbuka' else '#0b8068',1)
t(282,790,'Setiap perubahan status menyimpan petugas, waktu, dan catatan penanganan.',13,mut);im.save(O/'admin-alarm-list-lengkap.png')
im,d,t,bx=base('Laporan','Laporan operasional','Ringkasan penerimaan data, pemakaian, dan alarm')
bx(260,112,1404,195,'#eaf5f6');t(282,130,'Periode laporan',14,teal,1);t(430,130,'01–22 Desember 2026',15);t(760,130,'Wilayah: Semua',15);bx(1190,126,1382,172,teal);t(1234,140,'Export CSV',13,'#fff',1)
for i,(lab,val) in enumerate([('Pembacaan diterima','98,4%'),('Pemakaian total','752,01 m³'),('Alarm terbuka','12'),('Meter offline','14')]):
 x=260+i*288;bx(x,220,x+270,322);t(x+18,238,lab,13,mut);t(x+18,267,val,23,orange if i>1 else ink,1)
bx(260,345,850,790);t(282,365,'Success rate pembacaan',19,b=True);d.line((310,690,790,690),fill=line,width=2);pts=[(320,590),(390,550),(460,575),(530,490),(600,515),(670,470),(740,500)];d.line(pts,fill=teal,width=4)
for x,y in pts:d.ellipse((x-5,y-5,x+5,y+5),fill=teal)
for i,s in enumerate(['16 Des','17 Des','18 Des','19 Des','20 Des','21 Des','22 Des']):t(300+i*70,712,s,11,mut)
bx(880,345,1404,790);t(902,365,'Ringkasan per wilayah',19,b=True)
for i,(a,bv,c) in enumerate([('Jakarta Pusat','312','99,1%'),('Jakarta Timur','286','98,7%'),('Jakarta Utara','248','97,4%'),('Jakarta Selatan','221','98,0%')]):
 y=430+i*70;t(902,y,a,14,b=True);t(1190,y,bv,14);t(1280,y,c,14,'#0b8068',1);d.line((902,y+30,1370,y+30),fill=line)
im.save(O/'admin-laporan-operasional.png')
im,d,t,bx=base('Panduan pengguna','Status keamanan login','State yang ditampilkan saat OTP dan password bermasalah')
states=[('OTP kedaluwarsa','Kode OTP sudah tidak berlaku. Minta kode baru untuk melanjutkan.','Kirim OTP baru'),('Password salah 3 kali','Akun dikunci sementara selama 15 menit untuk melindungi akun.','Coba lagi setelah 15 menit'),('Email tidak ditemukan','Email belum terdaftar atau belum diaktifkan Admin.','Hubungi Admin'),('Sesi berakhir','Sesi Anda berakhir. Masuk kembali untuk melanjutkan.','Masuk kembali')]
for i,(head,desc,action) in enumerate(states):
 x=260+(i%2)*575;y=125+(i//2)*330;bx(x,y,x+520,y+260);t(x+24,y+25,head,19,b=True);t(x+24,y+80,desc,14,mut);bx(x+24,y+166,x+250,y+214,teal);t(x+45,y+181,action,13,'#fff',1);t(x+24,y+232,'State wajib memiliki pesan yang jelas dan jalan keluar.',12,mut)
im.save(O/'user-security-error-states.png')
print('done')
