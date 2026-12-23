import sys
from PIL import Image
o,h,*fs=sys.argv[1:];h=int(h)
im=[Image.open(f).convert('RGB') for f in fs]; im=[i.resize((int(i.width*h/i.height),h)) for i in im]
c=Image.new('RGB',(sum(i.width for i in im)+8*len(im),h),'white');x=0
for i in im: c.paste(i,(x,0));x+=i.width+8
c.save(o)
