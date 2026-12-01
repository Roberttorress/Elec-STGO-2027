import sys
from PIL import Image
out=sys.argv[1];fs=sys.argv[2:]
ims=[Image.open('shots/'+f+'.png').convert('RGB') for f in fs]
w=520;ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]
h=max(i.height for i in ims);S=Image.new('RGB',(w*len(ims)+10*(len(ims)-1),h),'#888')
x=0
for i in ims:S.paste(i,(x,0));x+=w+10
S.save('shots/'+out+'.jpg',quality=82)
