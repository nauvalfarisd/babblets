"""Potong komponen UI dari lembar hasil ChatGPT.
Pakai: python3 tools/crop_ui.py  (dari root repo)
Input : assets/raw/ui/ui-lembar-1.png ... ui-lembar-10.png, tools/ui-crops.json
Output: assets/ui/<nama>.png (latar transparan, label abu-abu dibuang)
Butuh: pip install pillow numpy scipy
"""
import json,os,sys
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW=os.path.join(ROOT,'assets','raw','ui');OUT=os.path.join(ROOT,'assets','ui')
os.makedirs(OUT,exist_ok=True)
crops=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ui-crops.json')))
def find(k):
    for ext in ('png','jpg','jpeg','webp'):
        p=os.path.join(RAW,f'ui-lembar-{k}.{ext}')
        if os.path.exists(p): return p
    sys.exit(f'Tidak ditemukan: ui-lembar-{k} di {RAW}')
n=0
for k,sheet in crops.items():
    im=Image.open(find(k)).convert('RGB')
    if list(im.size)!=sheet['size']:
        sx=im.size[0]/sheet['size'][0];sy=im.size[1]/sheet['size'][1]
    else: sx=sy=1
    for name,(x0,y0,x1,y1) in sheet['parts'].items():
        c=im.crop((round(x0*sx),round(y0*sy),round(x1*sx),round(y1*sy)))
        a=np.asarray(c).astype(float)/255;mx=a.max(2);mn=a.min(2);sat=(mx-mn)/(mx+1e-6)
        m=(sat>0.22)&(mx<0.985)
        m=nd.binary_closing(m,iterations=4);m=nd.binary_fill_holes(m)
        lab,cnt=nd.label(m)
        if cnt>1:
            areas=nd.sum(m,lab,range(1,cnt+1));keep=[i+1 for i,s in enumerate(areas) if s>=0.15*areas.max()]
            m=np.isin(lab,keep);m=nd.binary_fill_holes(m)
        m=nd.binary_dilation(m,iterations=2)
        alpha=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
        c.putalpha(alpha);bb=alpha.getbbox()
        if bb: c=c.crop(bb)
        c.save(os.path.join(OUT,name+'.png'));n+=1
print(f'Selesai: {n} komponen di {OUT}')
