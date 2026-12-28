import sys
from PIL import Image
out,cols,w,h=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); ns=sys.argv[5:]
W=Image.new('RGB',(cols*w,((len(ns)+cols-1)//cols)*h))
for i,n in enumerate(ns):
    try: m=Image.open(f'shots/{n}.png').convert('RGB').resize((w,h))
    except Exception as e: print(n,e); continue
    W.paste(m,((i%cols)*w,(i//cols)*h))
W.save(f'shots/{out}.jpg',quality=86)
