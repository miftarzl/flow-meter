from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

out=Path('D:/flow meter/design_assets/user-payment-errors.png')
im=Image.new('RGB',(1040,920),'#e8e9ea'); d=ImageDraw.Draw(im)
f='C:/Windows/Fonts/segoeui.ttf'; b='C:/Windows/Fonts/segoeuib.ttf'
def t(x,y,s,n=15,c='#173348',bold=False):d.text((x,y),s,font=ImageFont.truetype(b if bold else f,n),fill=c)
def box(a,z,c,e,fill='#fff',stroke=None,r=12):d.rounded_rectangle((a,z,c,e),r,fill=fill,outline=stroke)
def screen(x,label,title,desc,color,detail,button,foot):
 t(x,12,label,15,'#526b77',True)
 box(x,45,x+390,889,'#f5f7f8',r=26)
 d.rounded_rectangle((x,45,x+390,169),22,fill='#123644')
 t(x+24,77,'‹  Tagihan',18,'#fff',True)
 t(x+24,111,'AQUA / FLOW',13,'#b8d8df',True)
 box(x+20,194,x+370,465)
 d.ellipse((x+158,220,x+232,294),fill=color)
 if title.startswith('Pembayaran'):
  d.line((x+181,243,x+209,271),fill='#aa5b1c',width=5)
  d.line((x+209,243,x+181,271),fill='#aa5b1c',width=5)
 else:
  d.arc((x+178,240,x+212,274),25,300,fill='#087f8c',width=4)
  d.polygon([(x+210,237),(x+216,251),(x+201,248)],fill='#087f8c')
 t(x+30,318,title,21,bold=True)
 t(x+30,353,desc,13,'#5c7581')
 for i,(a,v) in enumerate(detail):
  y=396+i*25;t(x+30,y,a,12,'#6b838e');t(x+196,y,v,12,bold=True)
 box(x+20,487,x+370,640,'#fff')
 t(x+36,509,'Yang perlu Anda tahu',16,bold=True)
 for i,s in enumerate(foot):t(x+36,547+i*24,s,12,'#5c7581')
 box(x+20,682,x+370,733,'#087f8c');t(x+65,697,button,14,'#fff',True)
 t(x+23,771,'Beranda     Riwayat     Tagihan     Profil',12,'#78919a')

screen(80,'01  PEMBAYARAN GAGAL','Pembayaran belum berhasil',
       'Provider belum mengonfirmasi pembayaran.', '#fff0df',
       [('Status','Gagal'),('Referensi','TRX-DEMO-24012')],
       'Lihat status terbaru',
       ['Periksa mutasi rekening sebelum mencoba lagi.','Jika dana terdebit, hubungi bantuan dengan referensi.','Aplikasi tidak mengubah status lunas secara manual.'])
screen(570,'02  INQUIRY TIDAK TERSEDIA','Tagihan belum tersedia',
       'Data resmi PAM JAYA gagal dimuat.', '#eaf5f6',
       [('Diperiksa','22 Des 2026, 09.15'),('Nomor','•••• 0481')],
       'Coba ambil tagihan lagi',
       ['Nominal dari flow meter bukan tagihan resmi.','Pembayaran tidak tersedia sampai inquiry berhasil.','Coba lagi nanti atau hubungi bantuan.'])
im.save(out);print(out)
