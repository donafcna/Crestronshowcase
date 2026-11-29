"""Data masks for the approved room photos. No generated images or videos.
Polygons follow crowns rather than the whole glazing. Rigid lines are guarded
by more than the maximum wind travel; sky, mountains and interior stay fixed.
"""
from pathlib import Path
import cv2, numpy as np, json
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/plan3d/villa-photo'
# Normalized photograph coordinates: independent crowns / forest bands.
REGIONS={
 'salon': [[(.16,.25),(.35,.25),(.34,.30),(.28,.38),(.23,.49),(.16,.61)],[(.17,.52),(.23,.49),(.28,.55),(.36,.53),(.45,.49),(.50,.57),(.50,.62),(.17,.62)]],
 'cuisine': [[(.177,.265),(.20,.265),(.225,.40),(.245,.47),(.24,.50),(.177,.50)],[(.235,.478),(.28,.46),(.34,.478),(.36,.50),(.235,.50)]],
 'repas': [[(.225,.39),(.253,.356),(.275,.47),(.29,.51),(.225,.545)],[(.30,.48),(.332,.418),(.36,.52),(.36,.545),(.30,.545)]],
 'suite': [[(.213,.25),(.232,.266),(.25,.41),(.262,.48),(.222,.50),(.213,.40)],[(.264,.46),(.303,.49),(.326,.45),(.353,.43),(.385,.46),(.419,.43),(.461,.435),(.485,.42),(.485,.55),(.30,.55)]],
 'chambre1': [[(.19,.268),(.21,.29),(.244,.46),(.265,.49),(.242,.536),(.19,.536)],[(.349,.51),(.37,.45),(.396,.52),(.418,.48),(.452,.516),(.455,.537),(.35,.537)]],
 'chambre2': [[(.23,.41),(.265,.332),(.28,.38),(.301,.50),(.325,.52),(.23,.537)],[(.32,.52),(.349,.45),(.369,.51),(.396,.474),(.414,.49),(.435,.47),(.48,.495),(.48,.535),(.32,.535)]],
 'bureau': [[(.213,.265),(.237,.278),(.255,.374),(.275,.43),(.285,.50),(.213,.518)],[(.276,.475),(.30,.48),(.32,.516),(.276,.516)]],
 'chambre3': [[(.202,.277),(.223,.30),(.248,.43),(.263,.514),(.202,.514)],[(.425,.47),(.449,.39),(.474,.46),(.474,.514),(.424,.514)]],
 'invites': [[(.204,.409),(.24,.427),(.28,.48),(.313,.46),(.34,.505),(.38,.478),(.40,.53),(.455,.53),(.455,.559),(.204,.559)]],
 'poolhouse': [[(.203,.47),(.216,.379),(.242,.47),(.254,.51),(.203,.51)],[(.30,.50),(.328,.447),(.346,.51),(.37,.515),(.39,.50),(.43,.526),(.30,.526)],[(.163,.305),(.18,.301),(.192,.33),(.163,.316)]],
 'piscine': [[(.32,.43),(.36,.40),(.39,.44),(.46,.425),(.50,.40),(.57,.403),(.63,.355),(.67,.43),(.67,.48),(.33,.48)],[(.91,.06),(.98,0),(1,0),(1,.204),(.90,.212)],[(.30,.46),(.35,.47),(.38,.53),(.31,.53)],[(.47,.51),(.57,.49),(.64,.52),(.64,.55),(.47,.55)]],
 'sauna': [[(0,.38),(.014,.34),(.035,.48),(.035,.67),(0,.67)]],
 'bar': [[(.148,.454),(.178,.46),(.22,.48),(.255,.47),(.30,.49),(.34,.45),(.38,.43),(.38,.529),(.148,.529)]],
 'garage': [[(.038,.38),(.049,.34),(.06,.44),(.06,.484),(.038,.484)],[(.08,.41),(.092,.37),(.108,.46),(.118,.48),(.08,.48)]],
 'technique': [[(.515,.292),(.536,.291),(.55,.32),(.547,.357),(.515,.357)],[(.638,.388),(.66,.36),(.689,.414),(.638,.421)]]
}
# Trunk centerlines and foreground obstacles in the same coordinates.
LINES={
 'salon': [[(.181,.27),(.171,.61)],[(.16,.40),(.27,.28)]],
 'cuisine': [[(.19,.27),(.197,.50)]],
 'repas': [[(.25,.38),(.254,.54)],[(.331,.44),(.333,.54)]],
 'suite': [[(.224,.27),(.227,.49)],[(.352,.46),(.353,.55)]],
 'chambre1': [[(.201,.28),(.207,.533)]],
 'chambre2': [[(.269,.36),(.269,.533)],[(.35,.47),(.351,.533)]],
 'bureau': [[(.229,.28),(.236,.515)]],
 'chambre3': [[(.211,.29),(.218,.51)],[(.448,.43),(.45,.51)]],
 'invites': [[(.236,.45),(.237,.557)]],
 'poolhouse': [[(.218,.41),(.22,.511)],[(.327,.47),(.329,.522)]],
 'piscine': [[(.973,.07),(.972,.204)],[(.628,.39),(.63,.48)]],
 'sauna': [[(.015,.40),(.016,.64)]],
 'bar': [[(.333,.48),(.334,.529)]],
 'garage': [[(.048,.38),(.049,.48)],[(.092,.40),(.093,.48)]],
 'technique': [[(.526,.303),(.528,.353)]]
}
def generate(key,polygons):
 photo=cv2.imread(str(ROOT/'public/plan3d/salon-photo/salon-on.png' if key=='salon' else OUT/f'{key}.jpg'))
 h,w=photo.shape[:2];scale=np.array([w,h]);support=np.zeros((h,w),np.uint8);locked=np.zeros_like(support)
 def pts(p):return np.round(np.array(p)*scale).astype(np.int32)
 for p in polygons:cv2.fillPoly(support,[pts(p)],255)
 for line in LINES[key]:cv2.polylines(locked,[pts(line)],False,255,9)
 # Lock elongated vertical/horizontal structures as a second protection layer.
 gray=cv2.cvtColor(photo,cv2.COLOR_BGR2GRAY);dark=(gray<90).astype(np.uint8)*255
 rigid=cv2.morphologyEx(dark,cv2.MORPH_OPEN,np.ones((33,2),np.uint8))
 rigid=cv2.max(rigid,cv2.morphologyEx(dark,cv2.MORPH_OPEN,np.ones((2,35),np.uint8)))
 locked=cv2.max(locked,cv2.dilate(rigid,np.ones((7,7),np.uint8)))
 distance=cv2.distanceTransform(support,cv2.DIST_L2,5);edge=np.clip(distance/8,0,1)
 safe=np.clip(cv2.distanceTransform(255-locked,cv2.DIST_L2,5)/7,0,1)
 # No hue threshold: snow-covered evergreen branches must also respond.
 strength=edge*edge*(3-2*edge)*safe*safe*(3-2*safe)*.62
 mask=np.zeros_like(photo);mask[:,:,2]=np.round(255*strength).astype(np.uint8)
 dest=OUT/f'{key}-foliage-mask.png';cv2.imwrite(str(dest),mask,[cv2.IMWRITE_PNG_COMPRESSION,9])
 return {'room':key,'bytes':dest.stat().st_size,'movingPixels':int(np.count_nonzero(mask[:,:,2]))}
if __name__=='__main__':print(json.dumps([generate(k,p) for k,p in REGIONS.items()],indent=2))
