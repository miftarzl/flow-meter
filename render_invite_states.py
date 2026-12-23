from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

out=Path('D:/flow meter/design_assets/admin-invite-states.png')
im=Image.new('RGB',(1440,900),'#f3f6f7'); d=ImageDraw.Draw(im)
f='C:/Windows/Fonts/segoeui.ttf'; b='C:/Windows/Fonts/segoeuib.ttf'
def t(x,y,s,n=15,c='#173348',bold=False):d.text((x,y),s,font=ImageFont.truetype(b if bold else f,n),fill=c)
def box(a,z,c,e,fill='#fff',stroke=None):d.rounded_rectangle((a,z,c,e),10,fill=fill,outline=stroke)
d.rectangle((0,0,226,900),fill='#112d3c');t(24,25,'AQUA / FLOW',22,'#fff',True)
for i,s in enumerate(['Ringkasan','Pelanggan','Meter & gateway','Alarm','Tagihan & pembayaran','Persetujuan hapus','Admin & hak akses','Laporan','Panduan pengguna']):
 y=121+i*52
 if s=='Admin & hak akses':box(12,y-7,214,y+34,'#1d6b7c')
 t(26,y,s,15,'#fff' if s=='Admin & hak akses' else '#c2d3da',s=='Admin & hak akses')
t(260,28,'Undangan Admin',29,bold=True);t(260,69,'Kondisi setelah Superadmin menyimpan akun dan mengirim undangan.',14,'#66818c')
states=[('Undangan terkirim','Andi Saputra · andi@aqua.id','Email aktivasi dikirim. Akun menunggu verifikasi email.','Lihat akun','#eaf5f6','#087f8c'),('Pengiriman gagal','Andi Saputra · andi@aqua.id','Akun tersimpan, tetapi email belum terkirim. Periksa alamat lalu kirim ulang.','Kirim ulang','#fff4e8','#aa5b1c')]
for i,(head,person,desc,action,tint,accent) in enumerate(states):
 x=260+i*575;box(x,120,x+550,760);box(x+24,148,x+526,216,tint);t(x+42,168,head,19,accent,True)
 t(x+24,250,'Akun Admin',14,'#66818c');t(x+24,281,person,17,bold=True)
 t(x+24,333,'Role: Admin wilayah',14);t(x+24,365,'Wilayah: Jakarta Pusat',14);t(x+24,410,desc,13,'#66818c')
 box(x+24,650,x+256,702,accent);t(x+52,666,action,14,'#fff',True)
 t(x+24,723,'Log menyimpan waktu, aktor, dan status email.',12,'#66818c')
box(260,789,1385,851,'#eaf5f6');t(282,810,'Tidak ada sandi yang dikirim melalui email. Admin membuat sandi setelah verifikasi email.',14,'#087f8c',True)
im.save(out);print(out)
