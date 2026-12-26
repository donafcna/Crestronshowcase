// Rectangles normalized to the approved photographic assets, measured inside frames.
// curtains : photographed floor-to-ceiling panels become the motorised curtains — rail/floor y,
// left/right = [outer stack edge, inner stack edge, meeting point] ; a single panel travels to the far reveal.
// mask : <key>-curtain-mask.png keeps the furniture standing in front of the curtain plane.
export const PHOTO_ROOMS = {
  0: { key:'overview', name:'Vue générale', water:[[.748,.55],[.81,.55],[.95,.67],[.85,.67]] },
  1: { key:'salon', name:'Salon', window:[.1555,.2435,.347,.431], tv:[.6035,.3195,.2305,.2315] },
  2: { key:'cuisine', name:'Cuisine', window:[.17,.26,.299,.235], tv:[.632,.329,.155,.149] },
  3: { key:'repas', name:'Salle à manger', curtains:{rail:0.2019, floor:0.6036, left:[0.1376,0.2033,0.4874], right:null, mask:true}, foreground:[[.4085,.303],[.421,.292],[.445,.281],[.48,.274],[.507,.272],[.55,.28],[.601,.302],[.598,.312],[.548,.326],[.504,.329],[.456,.323],[.421,.315]], window:[.223,.29,.257,.25], tv:[.615,.322,.207,.197] },
  4: { key:'suite', name:'Suite parentale', curtains:{rail:0.0797, floor:0.6185, left:[0.1047,0.1794,0.5084], right:null, mask:true}, window:[.203,.228,.294,.333], landscapeSource:[.208,.243,.282,.314], tv:[.602,.308,.22,.21] },
  5: { key:'chambre1', name:'Chambre 1', curtains:{rail:0.101, floor:0.8502, left:[0.0837,0.1615,0.3215], right:[0.5592,0.4815,0.3215], mask:true, sample:[0.1202,0.1435,0.1010,0.5558], sampleRight:[0.5126,0.5353,0.1010,0.7301]}, window:[.185,.256,.277,.272], tv:[.605,.314,.202,.196] },
  6: { key:'chambre2', name:'Chambre 2', curtains:{rail:0.1594, floor:0.7492, left:[0.1406,0.2063,0.3544], right:[0.5652,0.5024,0.3544], mask:true}, window:[.218,.273,.273,.272], tv:[.617,.334,.209,.191] },
  7: { key:'bureau', name:'Bureau', curtains:{rail:0.1063, floor:0.7917, left:[0.1226,0.1824,0.5173], right:null, mask:true}, window:[.208,.252,.289,.273], tv:[.597,.288,.226,.214] },
  8: { key:'cinema', name:'Home Cinéma', tv:[.289,.238,.421,.341] },
  9: { key:'chambre3', name:'Chambre 3', curtains:{rail:0.17, floor:0.7333, left:[0.1196,0.1854,0.3364], right:[0.5562,0.4874,0.3364], mask:true, sample:[0.1346,0.1543,0.1700,0.5303], sampleRight:[0.5335,0.5538,0.1700,0.7205]}, window:[.197,.263,.284,.26], tv:[.624,.33,.182,.177] },
  10: { key:'invites', name:'Suite invités', curtains:{rail:0.1966, floor:0.7439, left:[0.1196,0.1794,0.3289], right:[0.5263,0.4785,0.3289], mask:true, sample:[0.1358,0.1537,0.1966,0.5962]}, window:[.1944,.293,.2673,.28], tv:[.62,.35,.207,.198] },
  11: { key:'poolhouse', name:'Pool House', curtains:{rail:0.2125, floor:0.7067, left:[0.0,0.0658,0.5024], right:null, mask:true, sample:[0.002,0.02,0.2125,0.568]}, window:[.125,.295,.37,.342], tv:[.602,.345,.215,.205] },
  12: { key:'piscine', name:'Piscine & Spa', water:[[.363,.58],[.636,.58],[1,.81],[1,1],[.16,1]] },
  13: { key:'sauna', name:'Sauna & Hammam', steam:[.59,.3,.33,.5], heat:[.44,.59] },
  14: { key:'bar', name:'Bar & Lounge', window:[.142,.31,.248,.225], tv:[.69,.334,.177,.17] },
  15: { key:'garage', name:'Garage & Ateliers', tv:[.827,.329,.136,.134],
        // Porte sectionnelle photographiée : ouverture (x,y,w,h), rails au plafond [x gauche lointain, x droit lointain, y lointain, y linteau].
        door:{ rect:[.3236,.306,.3589,.321], track:[.245,.7596,.096,.2816] } },
  16: { key:'golf', name:'Simulateur de golf', tv:[.275,.26,.463,.416] },
  17: { key:'technique', name:'Local technique' },
};
