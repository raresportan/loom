from PIL import Image,ImageDraw
import io,struct
im=Image.new('RGBA',(1024,1024))
d=ImageDraw.Draw(im)
gold='#f3c879'
d.rounded_rectangle((76,76,948,948),195,'#092e2a',gold,12)
d.rounded_rectangle((106,106,918,918),170,outline='#c68a42',width=4)
for k in [-1,1]:
 def poly(c,*pts):d.polygon([(512+k*x,y) for x,y in pts],c)
 poly('#d63916',(0,376),(146,358),(315,195),(292,458),(366,563),(0,826))
 poly('#ff8228',(0,376),(155,366),(277,454),(0,802))
 poly('#42201a',(191,363),(288,256),(265,422))
 poly('#ffebbb',(0,822),(366,563),(210,542),(101,588),(0,754))
 poly('#092222',(57,522),(194,480),(132,550))
 poly(gold,(0,170),(29,217),(0,264))
d.ellipse((463,740,561,814),'#181c22')
b=b''
for size,tag in [(16,'icp4'),(32,'icp5'),(64,'icp6'),(128,'ic07'),(256,'ic08'),(512,'ic09'),(1024,'ic10')]:
 o=io.BytesIO();im.resize((size,size),Image.Resampling.LANCZOS).save(o,format='PNG');p=o.getvalue()
 b+=tag.encode()+struct.pack('>I',len(p)+8)+p
open('src/Loom.icns','wb').write(b'icns'+struct.pack('>I',len(b)+8)+b)
