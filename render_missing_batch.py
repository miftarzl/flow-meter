from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
O=Path('D:/flow meter/design_assets'); O.mkdir(exist_ok=True)
F='C:/Windows/Fonts/segoeui.ttf'; B='C:/Windows/Fonts/segoeuib.ttf'; ink='#173348'; muted='#66818c'; teal='#087f8c'; orange='#aa5b1c'; line='#dce7ea'
def base(active,title,sub):
 im=Image.new('RGB',(1440,900),'#f3f6f7');d=ImageDraw.Draw(im)
 def t(x,y,s,n=15,c=ink,b=False): d.text((x,y),s,font=ImageFont.truetype(B if b else F,n),fill=c)
 def box(a,b,c,e,fill='#fff',outline=None):d.rounded_rectangle((a,b,c,e),10,fill=fill,outline=outline)
 d.rectangle((0,0,226,900),fill='#112d3c');t(24,25,'AQUA / FLOW',22,'#fff',1);t(24,57,'Konsol operasional',12,'#a9c4ce')
 for i,s in enumerate(['Ringkasan','Pelanggan','Meter & gateway','Alarm','Tagihan & pembayaran','Persetujuan hapus','Admin & hak akses','Laporan','Panduan pengguna']):
  y=121+i*52
  if s==active:box(12,y-7,214,y+34,'#1d6b7c')
  t(26,y,s,15,'#fff' if s==active else '#c2d3da',s==active)
 t(260,28,title,29,b=True);t(260,69,sub,14,muted);return im,d,t,box

im,d,t,box=base('Admin & hak akses','Admin & hak akses','Kelola admin, role, wilayah, dan izin akses')
for i,(lab,val) in enumerate([('Total admin','18'),('Aktif','16'),('Menunggu aktivasi','2'),('Role','4')]):
 x=260+i*288;box(x,112,x+270,214);t(x+18,130,lab,13,muted);t(x+18,158,val,28,orange if i==2 else ink,1)
box(260,235,1404,836);t(282,255,'Daftar admin',19,b=True);box(282,297,780,340,'#f8fafb',line);t(299,308,'Cari nama atau email admin',13,muted);box(1185,297,1383,340,teal);t(1240,308,'Tambah admin',13,'#fff',1)
for x,s in [(282,'Admin'),(535,'Email'),(790,'Role'),(990,'Wilayah'),(1170,'Status'),(1290,'Aksi')]:t(x,374,s,13,muted,1)
rows=[('Andi Saputra','andi@aqua.id','Admin wilayah','Jakarta Pusat','Aktif'),('Sari Wulandari','sari@aqua.id','Admin billing','Jakarta Timur','Aktif'),('Bimo Rahman','bimo@aqua.id','Admin operasi','Jakarta Utara','Menunggu'),('Nadia Putri','nadia@aqua.id','Viewer laporan','Semua wilayah','Aktif')]
for i,r in enumerate(rows):
 y=420+i*72;d.line((282,y-14,1382,y-14),fill=line);t(282,y,r[0],14,b=True);t(535,y,r[1],14);t(790,y,r[2],14);t(990,y,r[3],14);t(1170,y,r[4],14,orange if r[4]!='Aktif' else '#0b8068',1);t(1290,y,'Edit  ·  Nonaktifkan',13,teal,1)
t(282,790,'Superadmin dapat membuat role dan mengubah izin. Admin biasa hanya mengelola pelanggan sesuai wilayah.',13,muted)
im.save(O/'superadmin-admin-access.png')

im,d,t,box=base('Persetujuan hapus','Persetujuan hapus akun','Permintaan penghapusan yang menunggu keputusan Superadmin')
box(260,112,1404,197,'#fff4e8');t(282,130,'Persetujuan wajib',16,orange,1);t(282,158,'Admin tidak dapat menghapus langsung. Setiap permintaan harus memuat alasan dan disetujui Superadmin.',14)
box(260,221,1404,835);t(282,242,'Daftar permintaan',19,b=True);box(282,282,760,325,'#f8fafb',line);t(299,293,'Cari pelanggan atau pengaju',13,muted);box(1190,282,1382,325,'#fff',line);t(1220,293,'Filter status',13)
for x,s in [(282,'Pelanggan'),(520,'Pengaju'),(730,'Alasan'),(1030,'Diajukan'),(1205,'Status'),(1300,'Tindakan')]:t(x,360,s,13,muted,1)
rows=[('Citra Office · P-08414','Bimo Rahman','Meter dipindahkan','22 Des, 08.12','Menunggu'),('Rafi Nugraha · P-08416','Andi Saputra','Data pelanggan ganda','21 Des, 16.40','Menunggu'),('Dewi Pratama · P-08415','Sari Wulandari','Permintaan pelanggan','20 Des, 10.05','Ditolak')]
for i,r in enumerate(rows):
 y=407+i*92;d.line((282,y-16,1382,y-16),fill=line);t(282,y,r[0],14,b=True);t(520,y,r[1],14);t(730,y,r[2],14);t(1030,y,r[3],14);t(1205,y,r[4],14,orange if r[4]=='Menunggu' else muted,1);t(1300,y,'Detail',14,teal,1)
box(282,700,1382,788,'#eaf5f6');t(304,720,'Saat membuka detail',14,teal,1);t(304,748,'Superadmin melihat identitas, alasan, dampak meter, lalu memilih Setujui atau Tolak. Keputusan wajib memiliki catatan.',14)
im.save(O/'superadmin-delete-approval.png')

im,d,t,box=base('Meter & gateway','Meter dan gateway','Daftar perangkat, status koneksi, dan hubungan ke pelanggan')
for i,(lab,val) in enumerate([('Meter terdaftar','1.248'),('Aktif','1.221'),('Offline','14'),('Baterai rendah','13')]):
 x=260+i*288;box(x,112,x+270,214);t(x+18,130,lab,13,muted);t(x+18,158,val,28,orange if i>1 else ink,1)
box(260,235,1404,836);t(282,255,'Daftar meter',19,b=True);box(282,297,720,340,'#f8fafb',line);t(299,308,'Cari meter, pelanggan, atau gateway',13,muted);box(1190,297,1382,340,teal);t(1235,308,'Tambah meter',13,'#fff',1)
for x,s in [(282,'Meter'),(510,'Pelanggan'),(735,'Gateway'),(930,'Terakhir diterima'),(1130,'Baterai'),(1245,'Status'),(1330,'Aksi')]:t(x,374,s,12,muted,1)
rows=[('FM-20481','Maya Putri','GW-017','22 Des, 06.00','18%','Perlu cek'),('FM-20477','Bima House','GW-017','22 Des, 06.00','86%','Aktif'),('FM-20312','Citra Office','GW-021','20 Des, 06.00','42%','Tertunda'),('FM-20314','Dewi Pratama','GW-021','22 Des, 06.00','73%','Aktif')]
for i,r in enumerate(rows):
 y=420+i*72;d.line((282,y-14,1382,y-14),fill=line);t(282,y,r[0],14,b=True);t(510,y,r[1],14);t(735,y,r[2],14);t(930,y,r[3],14);t(1130,y,r[4],14,orange if r[4]=='18%' else ink,1);t(1245,y,r[5],14,orange if r[5]!='Aktif' else '#0b8068',1);t(1330,y,'Detail',13,teal,1)
t(282,790,'Data flow diperbarui 1 kali sehari. Status gateway dan penerimaan data dipantau terpisah dari flow meter.',13,muted)
im.save(O/'admin-meter-gateway-list.png')
print('done')
