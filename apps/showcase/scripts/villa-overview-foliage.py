"""Bake a data mask, never alter the approved day/night photographs.

R: leaf flexibility, G: lawn flexibility. All coordinates use the 1672x941
source. Hand-drawn supports exclude buildings, paving, water and fences;
trunks and plant anchors get a wider guard than the maximum wind displacement.
"""
from pathlib import Path
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/plan3d/villa-photo'
photo = cv2.imread(str(OUT / 'overview.jpg'))
H, W = photo.shape[:2]
assert (W, H) == (1672, 941)
foliage = np.zeros((H, W), np.float32)
grass = np.zeros_like(foliage)
locked = np.zeros((H, W), np.uint8)

def region(points, strength=1., target=foliage):
    mask = np.zeros((H, W), np.uint8)
    cv2.fillPoly(mask, [np.array(points, np.int32)], 255)
    # Fade inward: no moving pixels outside the calibrated region.
    distance = cv2.distanceTransform(mask, cv2.DIST_L2, 5)
    edge = np.clip(distance / 10., 0, 1)
    np.maximum(target, edge * edge * (3 - 2 * edge) * strength, out=target)

# Remote forest: sub-pixel movement, no mountain or snow displacement.
region([(160,0),(550,0),(790,91),(940,190),(910,194),(420,190),(345,174),(190,116)], .12)
region([(1195,213),(1420,124),(1672,70),(1672,269),(1460,255),(1350,256)], .10)
# Nearby crowns around the villa; deliberately trace each roof silhouette.
region([(0,0),(164,0),(186,117),(288,142),(355,182),(419,193),(419,316),(334,326),(334,428),(263,450),(263,565),(0,785)], .95)
region([(356,191),(399,126),(453,130),(471,178),(486,193)], .65)
region([(570,192),(582,135),(610,151),(622,188)], .55)
region([(635,193),(641,90),(684,65),(708,124),(733,190)], .65)
region([(906,196),(952,184),(1003,129),(1035,116),(1075,186),(1132,182),(1173,266),(1230,287),(1296,272),(1335,300),(1400,280),(1454,294),(1451,388),(1146,388),(1148,450),(1129,462),(1126,445),(1106,440),(1105,317),(903,316)], .8)
region([(1463,285),(1543,253),(1625,233),(1672,251),(1672,441),(1620,429),(1542,411),(1464,400)], .6)
# Beds, hedges and flowers. Pots and masonry below them remain fixed.
region([(0,571),(193,558),(252,574),(315,541),(339,563),(424,555),(471,585),(466,638),(206,637),(0,675)])
region([(436,641),(475,624),(473,682),(497,742),(526,758),(511,793),(428,790),(422,755),(438,694)])
region([(546,619),(585,627),(611,679),(598,748),(583,779),(553,777),(534,743),(551,699)])
region([(932,672),(969,662),(1000,696),(1030,731),(1064,762),(1050,791),(1005,783),(976,749),(945,722)])
region([(1070,622),(1118,622),(1153,646),(1149,711),(1190,750),(1207,783),(1140,787),(1096,768),(1101,731),(1077,683)])
region([(1129,467),(1183,461),(1219,490),(1220,507),(1205,520),(1177,510),(1151,495)], .75)
region([(1194,526),(1270,550),(1354,588),(1427,622),(1500,671),(1672,736),(1672,790),(1569,770),(1450,717),(1384,662),(1290,614),(1210,570)], .9)
region([(1453,479),(1506,482),(1552,497),(1672,535),(1672,555),(1550,520),(1490,508)], .45)

def plant(cx, cy, rx, ry, strength=.75):
    angles = np.linspace(0, 2*np.pi, 32)
    region([(int(cx+rx*np.cos(a)),int(cy+ry*np.sin(a))) for a in angles], strength)
    cv2.line(locked, (cx,cy+ry//2), (cx,cy+ry+12), 255, 8)

for spec in [(511,541,34,34),(875,540,35,32),(594,405,23,27),
             (759,284,27,24),(365,412,17,19),(1109,589,22,22),
             (1149,611,28,28),(1374,475,12,14)]:
    plant(*spec)
# Short grass responds only very slightly; stone, stairs and fence excluded.
region([(230,646),(431,644),(418,739),(413,776),(213,776)], 1., grass)
region([(1216,589),(1348,650),(1435,708),(1540,754),(1592,779),(1220,774),(1183,700),(1161,646)], 1., grass)
region([(1540,532),(1672,563),(1672,601),(1601,591)], .65, grass)

# Saturation/color restrict motion to actual foliage inside generous supports.
# Extend to nearby pale blossoms; do not select greenish building reflections.
hsv = cv2.cvtColor(photo, cv2.COLOR_BGR2HSV)
leaves = ((hsv[:,:,0]>=15)&(hsv[:,:,0]<=100)&(hsv[:,:,1]>25)&(hsv[:,:,2]>24)).astype(np.uint8)*255
leaves = cv2.dilate(leaves, cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
support = cv2.GaussianBlur(leaves.astype(np.float32)/255, (0,0), 2)
foliage *= support

# Explicit trunks, visible attachments, distant houses and glazing rails.
for points, thickness in [([(89,150),(106,310),(112,500),(110,785)],12),
                          ([(271,209),(278,397)],8),
                          ([(1042,169),(1045,305)],8),
                          ([(1330,302),(1344,388)],8),
                          ([(577,657),(567,756)],6),
                          ([(967,697),(997,765)],6),
                          ([(1139,642),(1148,722)],6),
                          ([(283,440),(336,415),(381,415)],5),
                          ([(1452,683),(1582,744),(1672,783)],7),
                          ([(1517,501),(1672,540)],7),
                          ([(440,650),(424,739)],5),
                          ([(1151,484),(1151,511)],6)]:
    cv2.polylines(locked,[np.array(points,np.int32)],False,255,thickness+10)
for poly in [[(213,153),(376,151),(378,194),(210,198)],
             [(1171,268),(1273,259),(1280,309),(1173,310)],
             [(1430,276),(1562,267),(1574,307),(1420,312)]]:
    cv2.fillPoly(locked,[np.array(poly,np.int32)],255)
# Conservative terrace guard: keep only the upper crowns behind the right wing.
# Includes glass railing, concrete slab and a wide sampling margin. Color alone
# cannot distinguish green reflections in glass from actual foliage.
cv2.rectangle(locked, (890, 260), (1135, 465), 255, -1)
clearance=np.clip(cv2.distanceTransform(255-locked,cv2.DIST_L2,5)/10.,0,1)
foliage *= clearance*clearance*(3-2*clearance)
grass *= clearance*clearance*(3-2*clearance)
mask=np.zeros((H,W,3),np.uint8)
mask[:,:,2]=np.round(foliage*255).astype(np.uint8)
mask[:,:,1]=np.round(grass*255).astype(np.uint8)
target=OUT/'overview-foliage-mask.png'
cv2.imwrite(str(target),mask,[cv2.IMWRITE_PNG_COMPRESSION,9])
print(f'{target.name}: {target.stat().st_size} bytes; foliage {np.count_nonzero(foliage>.01)} pixels')
