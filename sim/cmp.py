import sys,os
from PIL import Image,ImageChops
a,b=sys.argv[1],sys.argv[2];fa=sorted(os.listdir(a));fb=sorted(os.listdir(b));bad=0
if fa!=fb:print('LISTAS DISTINTAS',set(fa)^set(fb))
for f in fa:
    if f not in fb:continue
    x=Image.open(a+'/'+f).convert('RGB');y=Image.open(b+'/'+f).convert('RGB')
    if x.size!=y.size:print('TAMAÑO',f,x.size,y.size);bad+=1;continue
    d=ImageChops.difference(x,y);bb=d.getbbox()
    if bb:
        n=sum(1 for p in d.getdata() if p!=(0,0,0));print('DIF',f,n,'px',bb);bad+=1
print(len(fa),'capturas ·',bad,'distintas')
