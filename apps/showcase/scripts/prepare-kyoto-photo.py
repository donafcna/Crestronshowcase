"""Cartes de lumière de la « Salle vitrée » de Kyoto Gardens (public/restaurant-photo/salle-vitree/).

Usage : python3 scripts/prepare-kyoto-photo.py <allumee.png> <eteinte.png>
Les deux photos (1344 x 756, même cadrage au pixel près) sont des images générées, pas un lieu réel.
Sorties : même rangement que prepare-kyoto-photos.py (eteinte, allumee, repartition, jardin, touches).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image,ImageDraw,ImageFilter
W,H=1344,756
on=np.asarray(Image.open(sys.argv[1]).convert('RGB'),np.float32)/255;off=np.asarray(Image.open(sys.argv[2]).convert('RGB'),np.float32)/255
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
def poly(ps,blur=0):
    m=Image.new('L',(W,H));d=ImageDraw.Draw(m)
    for p in ps:d.polygon(p,fill=255)
    if blur:m=m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m,np.float32)/255
def g(x,y,sx,sy,a=1):return a*np.exp(-((X-x)/sx)**2/2-((Y-y)/sy)**2/2)
# vitrage : panneaux moins ce qui passe devant (lampes, chaises, comptoir, tables)
glass=poly([[(472,266),(815,266),(815,549),(645,549),(645,505),(620,505),(620,490),(472,500)],[(864,266),(1046,266),(1046,452),(966,455),(962,468),(864,468)],[(1060,266),(1170,266),(1170,449),(1060,449)]])
glass*=1-poly([[(938,262),(971,262),(976,298),(934,298)],[(994,238),(1031,238),(1038,281),(987,281)],[(1093,268),(1124,268),(1130,301),(1088,301)],[(1008,200),(1016,200),(1016,240),(1008,240)],[(896,448),(966,448),(966,470),(896,470)],[(1002,447),(1070,447),(1070,460),(1002,460)],[(1106,447),(1176,447),(1176,460),(1106,460)],[(645,549),(645,505),(560,488),(472,488),(472,560),(645,560)],[(864,466),(864,560),(840,560),(840,466)]])
top=poly([[(472,225),(620,225),(620,256),(472,256)],[(639,225),(815,225),(815,256),(639,256)],[(867,225),(1046,225),(1046,256),(867,256)]])
garden=np.maximum(glass,top*.8)
soft=np.asarray(Image.fromarray((glass*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)),np.float32)/255
inter=1-np.clip(np.maximum(soft,garden),0,1)
# plafonniers : flaques au mur gauche, tables basses, passage
spot=(g(235,190,120,210,.95)+g(230,420,170,200,.45)+g(400,620,240,75,1)+g(520,520,130,45,.95)+g(735,640,130,150,.75)+g(420,740,330,90,.5)+g(1255,95,130,60,.35)+g(535,110,120,45,.6)+g(1020,560,190,90,.55)+g(1200,650,230,130,.5))
spot=np.clip(spot,0,1)*inter
spot=np.maximum(spot,np.clip(g(535,104,7,4,3)+g(1256,92,9,5,3),0,1))
# appliques et corniches : diff photo côté droit ; lumière rasante ajoutée sous la poutre et au pied du mur
right=np.clip((X-1150)/70,0,1)*np.clip((Y-262)/28,0,1)*(1-np.clip((Y-560)/90,0,1))*poly([[(1172,262),(1344,262),(1344,560),(1230,480),(1172,455)]],3)
wall=poly([[(0,0),(250,0),(414,130),(414,560),(330,592),(160,660),(158,756),(0,756)]],1.5)
line=np.clip((X-250)/164,0,1)*130
dd=np.where(X<250,Y+ (250-X)*.35,Y-line)
graze=np.exp(-np.clip(dd,0,None)/95)*wall*1.0
graze+=wall*np.exp(-np.clip(660-(X*.18)-Y,0,None)/70)*(Y<680)*.25
beam=poly([[(414,150),(1205,150),(1205,176),(414,176)]],7)*.9
slats=poly([[(866,60),(1200,60),(1200,172),(866,172)]],22)*.5
edgeL=490+(X-852)*(756-490)/(1250-852)
under=np.exp(-np.clip(Y-edgeL-34,0,None)/75)*np.clip((Y-edgeL-30)/8,0,1)*np.clip((X-925)/25,0,1)
bar=np.clip(graze*.5+np.maximum(beam,slats)+under*.85,0,1)*inter
# jardin : éclairage au sol, lanterne de pierre, troncs, pas japonais
gl=(g(632,410,16,14,1)+g(632,430,70,60,.55)+g(600,330,95,85,.75)+g(700,340,70,45,.4)+g(960,380,60,75,.85)+g(1000,330,45,50,.4)+g(730,505,70,24,.75)+g(745,455,45,30,.55)+g(540,440,40,60,.45)+g(880,455,50,20,.6)+g(890,520,30,18,.5)+g(1105,380,30,90,.25))
gl=np.clip(gl,0,1)*np.maximum(soft,top*.6)
# feuillage mobile : vert/feuilles, loin des bords et de la pierre
green=np.clip((off[...,1]-off[...,2]*.92)*14,0,1)
def blur(a,r):return np.asarray(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),np.float32)/255
inn=np.asarray(Image.fromarray((glass*255).astype('uint8')).filter(ImageFilter.MinFilter(9)),np.float32)/255
sway=blur(blur(green,3)*inn*np.clip((470-Y)/60,0,1),2.5)
def im(a):return (np.clip(a,0,1)*255).astype('uint8')
out=Path(__file__).resolve().parent.parent/'public/restaurant-photo/salle-vitree';out.mkdir(parents=True,exist_ok=True)
for name,source in (('allumee',sys.argv[1]),('eteinte',sys.argv[2])):Image.open(source).convert('RGB').save(out/f'{name}.webp',quality=90)
lift=np.clip((X/W-.5)/.45,0,1);lift=lift*lift*(3-2*lift)
Image.fromarray(np.dstack([im(right),im(right*0),im(right*0)])).save(out/'repartition.webp',quality=90)
Image.fromarray(np.dstack([im(spot),im(bar),im(lift*.5)])).save(out/'touches.webp',quality=90)
Image.fromarray(np.dstack([im(gl),im(sway),im(np.maximum(soft,top))])).save(out/'jardin.webp',quality=90)
