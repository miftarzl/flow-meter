from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
O=Path('D:/flow meter/design_assets');O.mkdir(exist_ok=True);F='C:/Windows/Fonts/segoeui.ttf';B='C:/Windows/Fonts/segoeuib.ttf'
im=Image.new('RGB',(1440,900),'#f3f6f7');d=ImageDraw.Draw(im);ink='#173348';mut='#66818c';teal='#087f8c';line='#dce7ea'
def t(x,y,s,n=15,c=ink,b=False):d.text((x,y),s,font=ImageFont.truetype(B if b else F,n),fill=c)
def bx(a,b,c,e,fill='#fff',outline=None):d.rounded_rectangle((a,b,c,e),10,fill=fill,outline=outline)
d.rectangle((0,0,226,900),fill='#112d3c');t(24,25,'AQUA / FLOW',22,'#fff',1);t(24,57,'Konsol operasional',12,'#a9c4ce')
for i,s in enumerate(['Ringkasan','Pelanggan','Meter & gateway','Alarm','Tagihan & pembayaran','Persetujuan hapus','Admin & hak akses','Laporan','Panduan pengguna']):
 y=121+i*52
 if s=='Admin & hak akses':bx(12,y-7,214,y+34,'#1d6b7c')
 t(26,y,s,15,'#fff' if s=='Admin & hak akses' else '#c2d3da',s=='Admin & hak akses')
t(260,28,'Reset sandi Admin',29,b=True);t(260,69,'Tindakan Superadmin untuk akun Andi Saputra · Admin wilayah',14,mut)
bx(260,112,1404,204,'#fff4e8');t(282,130,'Akses Superadmin',15,'#aa5b1c',1);t(282,158,'Reset ini membuat sandi sementara baru. Admin wajib mengganti sandi saat login berikutnya.',14)
bx(260,228,930,810);t(282,252,'Identitas Admin',19,b=True)
for i,(a,bv) in enumerate([('Nama','Andi Saputra'),('Email','andi@aqua.id'),('Role','Admin wilayah'),('Wilayah','Jakarta Pusat'),('Status','Aktif')]):
 y=305+i*58;t(282,y,a,14,mut);t(520,y,bv,15,'#0b8068' if a=='Status' else ink,a=='Status')
bx(970,228,1404,810);t(994,252,'Sandi sementara',19,b=True);t(994,295,'Tentukan sandi baru untuk Admin ini.',14,mut)
t(994,350,'Sandi sementara',14,ink,1);bx(994,380,1370,432,'#f8fafb',line);t(1012,396,'Masukkan sandi sementara',14,mut)
t(994,468,'Konfirmasi sandi',14,ink,1);bx(994,498,1370,550,'#f8fafb',line);t(1012,514,'Ulangi sandi sementara',14,mut)
bx(994,590,1370,678,'#eaf5f6');t(1014,610,'Setelah reset',14,teal,1);t(1014,638,'Login dengan sandi sementara →',13);t(1014,658,'wajib buat sandi baru.',13)
bx(994,710,1160,758,'#fff',line);t(1045,724,'Batal',14,ink,1);bx(1175,710,1370,758,teal);t(1210,724,'Reset sandi',14,'#fff',1)
t(282,750,'Perubahan dicatat pada audit log. Sandi tidak dikirim melalui email.',13,mut)
im.save(O/'superadmin-reset-admin-password.png');print('done')
