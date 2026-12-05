// Individually placed focal stems and supporting foliage. Back to front; no random scattering.
const s=(kind,x,y,angle=0,scale=.8)=>[kind,x,y,angle,null,scale];
const living=(preset,types,particles=0)=>({preset,types,count:types.length,particles,enabled:types.length>0,flowerMotion:false,seed:43,glow:.35});
const fruitPositions=[
 [174,132,-13,.82],[220,119,3,.85],[266,126,14,.84],[310,145,20,.82],
 [132,172,-26,.79],[176,173,-10,.92],[224,166,0,.92],[273,173,10,.91],[320,185,24,.88],[358,205,29,.73],
 [112,222,-25,.76],[156,220,-14,.9],[204,215,-8,.95],[254,219,4,.95],[303,230,15,.93],[347,247,27,.82],
 [128,271,-25,.8],[179,266,-13,.94],[228,267,-4,.96],[278,273,12,.95],[325,289,26,.85],
 [158,310,-21,.82],[209,315,-9,.92],[259,319,7,.94],[303,333,23,.76],[231,360,3,.79]
];
const originalPresets={
 lycheeHarvest:{name:'3D · Lychee harvest',wrap:'kraft',bow:'twine',background:'cream',living:living('vintage',[]),layout:[
  s('reliefFern',91,208,-34,.66),s('reliefFern',383,205,34,.66),s('reliefBreath',145,135,-24,.69),s('reliefBreath',332,126,24,.71),s('reliefBreath',100,272,-35,.57),s('reliefBreath',380,283,32,.57),s('reliefRuscus',236,111,0,.63),
  ...fruitPositions.map(([x,y,a,z])=>s('lychee',x,y,a,z)),
  s('breath',139,312,-25,.52),s('breath',330,327,24,.48),s('breath',274,362,10,.5)
 ]},
 reliefRomance:{name:'3D · Velvet rose',wrap:'linen',bow:'burgundy',background:'rose',living:living('romantic',['monarch']),layout:[
  s('reliefSilverEucalyptus',91,185,-32,.73),s('reliefRuscus',385,192,35,.74),s('reliefBreath',151,130,-15,.7),s('reliefBreath',329,124,20,.72),s('reliefRose',190,145,-12,1.02),s('reliefRose',294,155,14,1.02),s('reliefRose',115,238,-24,.9),s('reliefRose',357,241,22,.91),s('reliefRose',238,228,-4,1.18),s('reliefRose',175,321,-12,1.01),s('reliefRose',303,321,13,1.04),s('reliefBreath',238,355,2,.5)
 ]},
 reliefWoodland:{name:'3D · Woodland story',wrap:'kraft',bow:'twine',background:'forest',living:living('woodland',['bunny','squirrel','robin','monarch'],3),layout:[
  s('reliefFern',85,174,-37,.85),s('reliefFern',384,179,35,.85),s('reliefWheat',151,130,-15,.68),s('reliefSeedPods',319,123,18,.71),s('reliefDriedLavender',244,116,3,.7),s('reliefDaisy',138,214,-16,.91),s('reliefDaisy',340,215,17,.91),s('reliefMarigold',235,205,4,.9),s('reliefBerry',105,291,-26,.72),s('reliefBerry',370,293,25,.72),s('reliefDriedRose',185,294,-12,.9),s('reliefDriedRose',293,300,12,.9),s('reliefChamomile',239,345,2,.7)
 ]},
 reliefWedding:{name:'3D · Ivory wedding',wrap:'ivory',bow:'satin',background:'cream',living:living('vintage',[]),layout:[
  s('reliefSilverEucalyptus',91,185,-33,.8),s('reliefSilverEucalyptus',388,190,33,.8),s('reliefQueenAnne',161,112,-15,.65),s('reliefQueenAnne',319,114,15,.65),s('reliefCalla',240,112,3,.8),s('reliefGardenia',138,206,-15,.95),s('reliefMagnolia',340,213,16,.95),s('reliefWhiteRose',238,218,0,1.14),s('reliefWhiteRose',180,305,-10,1.02),s('reliefGardenia',302,310,12,1.02),s('reliefPearls',240,346,0,.75),s('breath',107,300,-21,.56),s('breath',370,300,21,.56)
 ]},
 reliefVintage:{name:'3D · Vintage herbarium',wrap:'linen',bow:'twine',background:'cream',living:living('vintage',[]),layout:[
  s('reliefPampas',108,148,-28,.83),s('reliefWheat',370,138,29,.83),s('reliefDriedLavender',179,114,-15,.75),s('reliefDriedLavender',286,112,14,.75),s('reliefDriedRose',237,166,0,1.03),s('reliefDriedRose',145,244,-18,.91),s('reliefDriedRose',334,246,18,.91),s('reliefStrawflower',237,268,3,1),s('reliefBunnyTail',100,287,-30,.69),s('reliefBunnyTail',377,286,30,.69),s('reliefSeedPods',191,330,-15,.73),s('reliefSeedPods',288,331,15,.73)
 ]},
 reliefButterflies:{name:'3D · Butterfly garden',wrap:'pixel-pink',bow:'pink',background:'rose',living:living('romantic',['paintedLady','morpho'],1),layout:[
  s('reliefFern',93,190,-34,.72),s('reliefRuscus',380,183,31,.74),s('reliefLavender',156,133,-17,.72),s('reliefLavender',321,134,18,.72),s('reliefCosmos',238,142,3,.9),s('reliefCosmos',133,226,-21,.91),s('reliefAnemone',341,232,20,.9),s('reliefDaisy',236,244,0,.95),s('reliefCosmos',185,316,-12,.85),s('reliefDaisy',298,321,13,.86),s('reliefForgetMeNot',111,310,-27,.59),s('reliefForgetMeNot',369,314,28,.59)
 ]},
 mixedBotanical:{name:'Mixed · Botanical painting',wrap:'mesh',bow:'gold',background:'forest',living:living('vintage',['luna'],0),layout:[
  s('fern',93,174,-35,.8),s('reliefMonstera',383,196,34,.82),s('lilySpray',170,142,-18,.68),s('reliefCherryBlossom',311,129,21,.77),s('reliefPeony',230,168,-4,1),s('orchid',128,235,-22,.94),s('reliefAnemone',342,235,17,.94),s('whiteRose',185,290,-12,.96),s('reliefRose',285,290,12,.95),s('breath',237,339,0,.67),s('reliefGiftTag',338,346,17,.57)
 ]}
};

// Occasion collection: authored species combinations and four composition
// profiles, not random flower scattering. Reuse existing SVG asset identities.
const profiles=[
 [[110,150,-32,.65],[360,162,31,.66],[176,118,-14,.68],[307,122,13,.69],[236,145,-3,.95],[142,222,-19,1.04],[333,218,20,1.02],[234,245,2,1.18],[181,305,-12,.99],[291,319,12,1]],
 [[130,137,-25,.72],[365,206,31,.7],[201,100,-8,.76],[320,145,18,.72],[233,159,-5,.93],[151,234,-16,.97],[330,236,17,.95],[224,251,0,1.16],[170,322,-15,.9],[291,318,15,1.02]],
 [[96,205,-38,.7],[384,198,36,.72],[146,156,-23,.7],[330,160,24,.74],[222,177,-3,1.03],[126,249,-24,.95],[348,242,22,.98],[238,253,5,1.15],[177,313,-15,.91],[299,315,14,.98]],
 [[122,164,-30,.68],[348,155,28,.68],[179,121,-14,.71],[298,113,12,.72],[244,137,4,.91],[137,222,-20,.96],[330,211,19,.99],[235,235,-4,1.12],[192,309,-10,.95],[306,290,15,.95]]
];
const occasionStudy=(name,occasion,wrap,bow,background,shape,kinds)=>({name,occasion,wrap,bow,background,living:living('vintage',[]),layout:profiles[shape].map(([x,y,a,z],i)=>s(kinds[i],x,y,a,z))});
const occasions={
 birthdayGold:occasionStudy('Birthday · Golden morning','birthday','sun-kraft','gold','cream',0,['reliefFern','reliefRuscus','reliefBreath','reliefWheat','reliefSunflower','reliefMarigold','reliefDaisy','reliefSunflower','reliefCosmos','reliefMarigold']),
 birthdayPink:occasionStudy('Birthday · Pink confetti','birthday','pixel-pink','pink','rose',2,['reliefFern','reliefRuscus','reliefBreath','reliefForgetMeNot','reliefPeony','reliefCosmos','reliefRose','reliefPeony','reliefDaisy','reliefRose']),
 birthdayBasket:occasionStudy('Birthday · Garden basket','birthday','wicker-basket','twine','sage',2,['reliefIvy','reliefFern','reliefBreath','reliefRuscus','reliefDaisy','reliefCosmos','reliefMarigold','reliefDaisy','reliefRose','reliefCosmos']),
 loveLetter:occasionStudy('Love · Rose letter','love','linen','burgundy','rose',0,['reliefRuscus','reliefSilverEucalyptus','reliefBreath','reliefBreath','reliefRose','reliefPeony','reliefRose','reliefRose','reliefPeony','reliefGiftTag']),
 loveVase:occasionStudy('Love · Porcelain roses','love','ceramic-vase','satin','gallery',1,['reliefRuscus','reliefOlive','reliefBreath','reliefBreath','reliefWhiteRose','reliefRose','reliefRose','reliefPeony','reliefWhiteRose','reliefRose']),
 gratitudeIvory:occasionStudy('Thank you · Quiet gratitude','gratitude','ivory','satin','sage',3,['reliefSilverEucalyptus','reliefRuscus','reliefBreath','reliefQueenAnne','reliefGardenia','reliefWhiteRose','reliefDaisy','reliefMagnolia','reliefWhiteRose','reliefChamomile']),
 gratitudeWarm:occasionStudy('Thank you · Autumn warmth','gratitude','kraft','twine','cream',1,['reliefWheat','reliefOlive','reliefSeedPods','reliefBunnyTail','reliefStrawflower','reliefMarigold','reliefDriedRose','reliefDriedRose','reliefStrawflower','reliefGiftTag']),
 graduationBlue:occasionStudy('Graduation · A bright chapter','graduation','ivory','gold','forest',1,['reliefFern','reliefRuscus','reliefForgetMeNot','reliefLavender','reliefSunflower','reliefDaisy','reliefSunflower','reliefMarigold','reliefCosmos','reliefDaisy']),
 congratulations:occasionStudy('Congratulations · Celebration','celebration','sun-kraft','gold','cream',2,['reliefFern','reliefRuscus','reliefWheat','reliefBreath','reliefMarigold','reliefCosmos','reliefSunflower','reliefDaisy','reliefMarigold','reliefSunflower']),
 getWell:occasionStudy('Get well · A softer day','get-well','ivory','pink','sage',3,['reliefSilverEucalyptus','reliefRuscus','reliefBreath','reliefChamomile','reliefDaisy','reliefWhiteRose','reliefCosmos','reliefDaisy','reliefChamomile','reliefCosmos']),
 sympathyWhite:occasionStudy('Sympathy · In remembrance','sympathy','linen','satin','sage',1,['reliefSilverEucalyptus','reliefOlive','reliefQueenAnne','reliefBreath','reliefCalla','reliefWhiteRose','reliefGardenia','reliefWhiteRose','reliefMagnolia','reliefGardenia']),
 sympathyVase:occasionStudy('Sympathy · Still garden','sympathy','ceramic-vase','none','cream',3,['reliefOlive','reliefRuscus','reliefBreath','reliefQueenAnne','reliefCalla','reliefGardenia','reliefWhiteRose','reliefMagnolia','reliefWhiteRose','reliefGardenia']),
 mothersDay:occasionStudy('Mother’s Day · Tender garden','mother','wicker-basket','pink','rose',2,['reliefIvy','reliefFern','reliefBreath','reliefForgetMeNot','reliefPeony','reliefRose','reliefDaisy','reliefPeony','reliefRose','reliefCosmos']),
 newBaby:occasionStudy('New baby · First light','baby','ivory','satin','cream',0,['reliefSilverEucalyptus','reliefRuscus','reliefBreath','reliefChamomile','reliefWhiteRose','reliefGardenia','reliefPeony','reliefMagnolia','reliefDaisy','reliefWhiteRose']),
 anniversary:occasionStudy('Anniversary · Always together','anniversary','linen','burgundy','gallery',2,['reliefRuscus','reliefOlive','reliefBreath','reliefDriedLavender','reliefRose','reliefDriedRose','reliefRose','reliefPeony','reliefRose','reliefPearls']),
 justBecause:occasionStudy('Just because · Blue meadow','everyday','mesh','twine','sage',3,['reliefFern','reliefIvy','reliefLavender','reliefForgetMeNot','reliefDaisy','reliefAnemone','reliefCosmos','reliefDaisy','reliefForgetMeNot','reliefChamomile']),
 springVase:occasionStudy('Just because · Spring porcelain','everyday','ceramic-vase','none','cream',1,['reliefFern','reliefRuscus','reliefBreath','reliefCherryBlossom','reliefPeony','reliefAnemone','reliefCosmos','reliefPeony','reliefDaisy','reliefGardenia'])
};
for(const [id,occasion] of Object.entries({lycheeHarvest:'everyday',reliefRomance:'love',reliefWoodland:'everyday',reliefWedding:'wedding',reliefVintage:'everyday',reliefButterflies:'everyday',mixedBotanical:'everyday'}))originalPresets[id].occasion=occasion;
const makeupLayout=(name,wrap,bow,background,items)=>({name,occasion:'beauty',wrap,bow,background,living:living('vintage',[]),layout:items.map(([id,x,y,a,z])=>s(id,x,y,a,z))});
const beauty={
 beautyRadiantRitual:makeupLayout('Beauty · Radiant ritual','ivory','satin','sage',[
 ['reliefFern',83,164,-28,.7],['reliefRuscus',394,166,30,.7],['reliefBreath',180,115,-15,.58],['reliefBreath',302,116,14,.58],['reliefWhiteRose',181,210,-10,.66],['reliefGardenia',307,210,10,.66],['makeupToner',139,157,-16,0.85],['makeupBronzer',246,116,4,0.92],['makeupSunscreen',341,174,18,0.84],['makeupLipButter',117,259,-16,0.82],['makeupGuaSha',235,227,4,0.86],['makeupAtomizer',353,278,22,0.83],['reliefWhiteRose',153,334,-10,.79],['reliefPeony',321,335,11,.78],['reliefBreath',239,350,0,.65],['reliefIvy',185,372,-15,.6],['reliefRuscus',290,372,15,.6],['reliefBreath',166,304,-21,.53],['reliefBreath',300,312,19,.53],['reliefIvy',240,356,-7,.57]]),
 giftChocolateHeart:{...makeupLayout('Gifts · Chocolate heart','pixel-pink','pink','rose',[
 ['reliefFern',88,168,-28,.7],['reliefRuscus',392,166,28,.7],['reliefRose',150,128,-14,.79],['reliefRose',329,130,14,.79],['reliefWhiteRose',240,101,0,.72],['reliefWhiteRose',181,179,-14,0.62],['reliefRose',300,182,14,0.62],['giftChocolateStrawberry',121,233,-12,.85],['giftTruffleBox',241,207,-4,0.96],['giftChocolateStrawberry',362,237,12,.85],['giftFoilPraline',155,308,-10,.79],['giftFoilPraline',322,309,10,.79],['reliefPeony',241,333,0,.79],['reliefBreath',181,347,-10,.61],['reliefBreath',301,347,10,.61],['reliefBreath',181,285,-17,0.55],['reliefIvy',300,312,17,0.56]]),occasion:'love'},
 beautyGlowEdit:makeupLayout('Beauty · Rose glow edit','ivory','satin','rose',[
 ['reliefFern',83,175,-30,.74],['reliefRuscus',398,178,28,.73],['reliefBreath',178,107,-12,.57],['reliefBreath',308,113,13,.57],['reliefIvy',90,249,-30,.64],['reliefRuscus',388,261,26,.62],['reliefWhiteRose',179,195,-12,.61],['reliefRose',304,195,13,.61],['reliefGardenia',184,275,-16,0.7],['reliefPeony',303,280,13,0.7],['makeupLipOil',141,153,-17,0.83],['makeupGlowDuo',240,112,4,0.91],['makeupCreamBlush',337,166,18,0.86],['makeupJellyTint',112,255,-15,0.83],['makeupPerfume',229,226,-5,0.87],['makeupLipLiner',352,274,23,0.81],['reliefRose',155,333,-12,.81],['reliefPeony',320,333,12,.81],['reliefBreath',238,345,0,.68],['reliefIvy',186,366,-17,.65],['reliefRuscus',284,365,17,.63],['reliefBreath',166,304,-21,.53],['reliefBreath',300,312,19,.53],['reliefIvy',240,356,-7,.57]]),
 beautySoftSculpt:makeupLayout('Beauty · Soft sculpt atelier','linen','gold','cream',[
 ['reliefOlive',86,167,-26,.74],['reliefFern',394,172,28,.73],['reliefBreath',180,107,-10,.59],['reliefBreath',303,108,10,.59],['reliefIvy',89,255,-27,.68],['reliefRuscus',391,255,29,.67],['reliefWhiteRose',180,191,-12,.65],['reliefGardenia',302,191,13,.65],['reliefWhiteRose',185,283,-12,.63],['reliefGardenia',301,286,12,.64],['makeupContourDuo',142,151,-20,0.86],['makeupCushion',249,120,5,0.91],['makeupBrowGel',343,174,16,0.84],['makeupBrowPomade',125,259,-15,0.82],['makeupFoundation',230,226,-4,0.87],['makeupEyeBrush',353,279,21,0.82],['reliefWhiteRose',152,335,-10,.81],['reliefGardenia',320,335,11,.81],['reliefBreath',239,345,0,.68],['reliefIvy',183,366,-18,.63],['reliefRuscus',290,366,18,.63],['reliefBreath',166,304,-21,.53],['reliefBreath',300,312,19,.53],['reliefIvy',240,356,-7,.57]]),
 beautyVanity:makeupLayout('Beauty · Vanity keepsakes','linen','satin','cream',[
 ['reliefFern',85,164,-29,.65],['reliefRuscus',397,163,28,.65],['reliefGardenia',179,196,-14,0.63],['reliefWhiteRose',305,205,14,0.64],['makeupPouch',130,157,-17,0.84],['makeupHeadband',240,110,3,0.88],['makeupCCcream',346,163,19,0.82],['makeupMirror',117,258,-14,0.78],['makeupLipstick',231,227,-5,0.82],['makeupFaceOil',351,275,21,0.79],['reliefWhiteRose',155,343,-10,.72],['reliefGardenia',318,343,13,.73],['reliefBreath',238,339,0,.57],['reliefBreath',180,295,-17,0.57],['reliefIvy',300,320,17,0.56]]),
 giftSweetBouquet:{...makeupLayout('Gifts · Chocolates and macarons','sun-kraft','gold','cream',[
 ['reliefOlive',88,153,-25,.68],['reliefFern',394,157,28,.65],['reliefRose',180,174,-12,0.61],['reliefWhiteRose',300,178,14,0.61],['giftWaferBar',116,132,-10,.75],['giftMacarons',240,113,4,0.93],['giftWaferBar',366,143,11,.74],['giftFoilPraline',107,238,-9,.85],['giftFoilPraline',195,233,2,.82],['giftFoilPraline',287,238,-6,.85],['giftFoilPraline',374,246,9,.82],['reliefRose',151,328,-12,.76],['reliefWhiteRose',319,330,12,.76],['reliefBreath',239,336,0,.59],['reliefBreath',178,285,-12,0.55],['reliefBreath',303,294,13,0.55]]),occasion:'celebration'},
 giftJewels:{...makeupLayout('Gifts · Velvet keepsakes','linen','burgundy','gallery',[
 ['reliefRuscus',83,165,-28,.65],['reliefOlive',397,163,27,.65],['reliefWhiteRose',180,194,-12,0.61],['reliefGardenia',301,198,13,0.61],['giftNecklace',138,151,-15,0.84],['giftEarrings',240,115,3,0.84],['giftBracelet',344,161,18,0.87],['giftRingBox',234,237,-4,0.91],['giftFoilPraline',107,255,-8,.79],['giftFoilPraline',374,258,8,.79],['reliefRose',147,337,-12,.76],['reliefGardenia',320,335,12,.76],['reliefBreath',235,339,0,.55],['reliefBreath',180,303,-15,0.53],['reliefIvy',300,309,15,0.55]]),occasion:'love'},

 beautySpa:makeupLayout('Beauty · Botanical spa','ivory','satin','sage',[
 ['reliefFern',92,160,-30,.66],['reliefOlive',382,152,29,.66],['reliefWhiteRose',180,201,-14,0.63],['reliefGardenia',304,202,14,0.64],['makeupSheetMask',142,151,-16,0.81],['makeupMicellar',241,112,4,0.85],['makeupFaceWash',341,165,18,0.79],['makeupWipes',116,262,-15,0.76],['makeupFaceOil',231,228,-4,0.84],['makeupHandCream',351,275,20,0.77],['reliefGardenia',153,335,-12,.76],['reliefWhiteRose',321,335,12,.76],['reliefBreath',239,337,0,.56],['reliefBreath',180,295,-17,0.57],['reliefIvy',300,320,17,0.56]]),
 beautySelfCare:makeupLayout('Beauty · Pink self-care','pixel-pink','pink','rose',[
 ['reliefFern',91,147,-35,.63],['reliefRuscus',385,165,31,.65],['reliefRose',180,204,-14,0.62],['reliefPeony',304,207,14,0.64],['makeupBodyMist',140,158,-16,0.81],['makeupPressNails',246,115,4,0.84],['makeupHandCream',343,171,19,0.79],['makeupBodyCream',117,265,-14,0.79],['makeupLipMask',233,228,-5,0.82],['makeupScrunchie',352,275,21,0.78],['reliefRose',150,340,-15,.73],['reliefPeony',320,340,12,.74],['reliefBreath',240,342,0,.56],['reliefBreath',179,301,-17,0.56],['reliefIvy',301,321,17,0.55]]),
 beautyGlamKit:makeupLayout('Beauty · Glam essentials','linen','gold','gallery',[
 ['reliefRuscus',86,167,-29,.65],['reliefOlive',394,164,29,.65],['reliefDriedRose',181,203,-14,0.63],['reliefWhiteRose',302,204,14,0.64],['makeupPrimer',139,156,-16,0.83],['makeupConcealerPalette',240,115,4,0.87],['makeupClawClip',340,171,18,0.84],['makeupKajal',116,267,-16,0.8],['makeupLipTint',230,229,-5,0.85],['makeupPowderBrush',350,274,22,0.76],['reliefDriedRose',149,340,-12,.76],['reliefWhiteRose',319,340,12,.76],['reliefBreath',239,344,0,.55],['reliefBreath',180,300,-17,0.57],['reliefIvy',301,321,17,0.56]]),
 beautyRose:makeupLayout('Beauty · Rose gold vanity','pixel-pink','satin','rose',[
 ['reliefFern',101,151,-35,.75],['reliefRuscus',371,155,28,.8],['reliefWhiteRose',181,195,-14,0.6],['reliefRose',300,198,14,0.6],['makeupPowderBrush',136,119,-19,1.05],['makeupEyeBrush',332,120,19,.9],['makeupEyeshadow',241,139,3,1.07],['makeupLipstick',111,241,-19,0.85],['makeupLipGloss',355,267,20,0.9],['makeupBlush',225,248,-7,1.03],['reliefRose',137,319,-14,.9],['reliefPeony',317,318,14,.95],['makeupSponge',249,339,8,.72],['reliefBreath',177,228,-7,.65],['reliefBreath',301,225,10,.65],['reliefBreath',181,297,-17,0.53],['reliefIvy',301,314,17,0.55]]),
 beautyNoir:makeupLayout('Beauty · Midnight atelier','linen','gold','gallery',[
 ['reliefRuscus',106,144,-30,.75],['reliefOlive',375,143,26,.75],['reliefWhiteRose',180,195,-14,0.63],['reliefDriedRose',303,195,14,0.64],['makeupMascara',126,151,-14,.94],['makeupEyeliner',345,145,20,.95],['makeupPerfume',238,121,4,1.07],['makeupEyeshadow',229,238,-6,0.96],['makeupLiquidLipstick',112,256,-18,0.84],['makeupNailPolish',354,274,20,0.85],['makeupHighlighter',235,328,7,.87],['reliefWhiteRose',136,333,-15,.88],['reliefDriedRose',326,330,12,.9],['reliefBreath',292,207,14,.65],['reliefBreath',181,294,-17,0.55],['reliefIvy',301,315,17,0.56]]),
 beautyBasket:makeupLayout('Beauty · Everyday essentials basket','wicker-basket','twine','sage',[
 ['reliefFern',104,168,-30,.8],['reliefIvy',374,179,27,.85],['reliefGardenia',180,260,-14,0.68],['reliefWhiteRose',300,257,14,0.67],['makeupSettingSpray',144,222,-12,0.83],['makeupFoundation',239,193,4,0.93],['makeupConcealer',334,221,18,0.83],['makeupPowder',142,298,-12,0.88],['makeupLoosePowder',330,302,14,0.87],['makeupPowderBrush',227,280,-4,0.82],['makeupLipBalm',177,355,-9,0.73],['makeupSponge',277,352,12,0.73],['reliefDaisy',95,330,-20,.78],['reliefCosmos',379,326,18,.75],['reliefBreath',180,327,-17,0.57],['reliefIvy',300,349,17,0.57]]),
 beautyEyes:makeupLayout('Beauty · Eye & lip celebration','ivory','burgundy','cream',[
 ['reliefFern',104,149,-30,.8],['reliefRuscus',367,156,27,.8],['reliefRose',182,199,-14,0.63],['reliefMarigold',300,200,14,0.64],['makeupBrowPencil',136,136,-13,.88],['makeupLipLiner',334,135,16,.88],['makeupEyeshadow',240,143,3,1.02],['makeupLashes',119,252,-16,0.8],['makeupCurler',350,266,20,0.87],['makeupLiquidBlush',230,240,-6,0.88],['makeupLipstick',178,325,-10,.82],['makeupLipGloss',294,325,12,.82],['reliefMarigold',93,328,-19,.78],['reliefRose',374,328,16,.82],['reliefBreath',180,294,-17,0.55],['reliefIvy',300,320,17,0.57]])
};
export const curatedPresets=Object.freeze({...originalPresets,...occasions,...beauty});

// Supporting stems add depth without replacing or relocating any of the original layout.
const support={
 lycheeHarvest:[s('reliefSilverEucalyptus',123,192,-38,.55),s('reliefRuscus',346,241,32,.54)],
 reliefRomance:[s('reliefFern',114,145,-42,.68),s('reliefRuscus',352,163,31,.67),s('reliefBreath',248,124,8,.58),s('reliefRose',265,285,6,.88)],
 reliefWoodland:[s('reliefIvy',101,267,-45,.64),s('reliefRuscus',313,165,22,.65),s('reliefBreath',200,190,-13,.61),s('reliefChamomile',276,275,10,.66)],
 reliefWedding:[s('reliefRuscus',125,169,-30,.72),s('reliefFern',354,160,33,.64),s('reliefSilverEucalyptus',234,157,8,.72),s('reliefBreath',273,270,9,.58),s('reliefWhiteRose',269,259,5,.86)],
 reliefVintage:[s('reliefOlive',118,186,-32,.66),s('reliefSeedPods',347,181,27,.65),s('reliefDriedLavender',248,193,13,.66),s('reliefStrawflower',198,254,-12,.76)],
 reliefButterflies:[s('reliefIvy',104,160,-32,.64),s('reliefFern',350,151,35,.68),s('reliefForgetMeNot',207,190,-16,.64),s('reliefCosmos',273,276,14,.75)],
 mixedBotanical:[s('reliefRuscus',127,178,-30,.66),s('reliefOlive',350,147,28,.62),s('reliefBreath',246,127,-4,.63),s('reliefAnemone',239,282,10,.81)]
};
for(const [id,stems] of Object.entries(support))curatedPresets[id].layout.unshift(...stems);

// Close the focal groups and break the row-like spacing seen in the first browser
// review. Existing saved JSON stores its own coordinates and is not reflowed.
const focal={
 reliefRomance:{reliefRose:[[257,278,-7,.95],[181,144,-14,1.04],[270,155,9,1.10],[133,225,-19,1.02],[337,219,18,1.08],[230,225,-5,1.27],[171,297,-17,1.12],[294,310,14,1.10]]},
 reliefWoodland:{reliefDaisy:[[148,209,-18,1.04],[322,228,17,1.04]],reliefMarigold:[[230,216,5,1.14]],reliefDriedRose:[[180,267,-14,1.14],[279,286,12,1.12]],reliefChamomile:[[280,258,13,.74],[234,327,2,.78]]},
 reliefWedding:{reliefGardenia:[[147,205,-15,1.10],[300,288,10,1.15]],reliefMagnolia:[[331,188,18,1.08]],reliefWhiteRose:[[269,253,8,.94],[229,211,-6,1.27],[172,285,-13,1.15]]},
 reliefVintage:{reliefDriedRose:[[229,169,-4,1.17],[155,235,-17,1.03],[322,251,17,1.08]],reliefStrawflower:[[194,255,-12,.85],[241,258,3,1.13]]},
 reliefButterflies:{reliefCosmos:[[267,265,12,.91],[218,145,-3,1.05],[141,222,-22,1.07],[192,296,-13,.98]],reliefAnemone:[[334,217,21,1.11]],reliefDaisy:[[237,228,3,1.10],[292,306,13,1.02]]},
 mixedBotanical:{reliefPeony:[[224,177,-7,1.17]],orchid:[[143,224,-19,1.07]],reliefAnemone:[[248,266,9,.90],[331,223,20,1.10]],whiteRose:[[178,285,-14,1.05]],reliefRose:[[289,300,12,1.09]]}
};
for(const [id,byKind] of Object.entries(focal)){
 const count={};for(const stem of curatedPresets[id].layout){const kind=stem[0],i=count[kind]??0;count[kind]=i+1;const pose=byKind[kind]?.[i];if(pose){stem[1]=pose[0];stem[2]=pose[1];stem[3]=pose[2];stem[5]=pose[3];}}
}
// Muted green provides contrast for ivory flowers; the previous ivory backdrop
// remains selectable and old gift links retain it.
curatedPresets.reliefWedding.background='sage';
const foregroundFill={
 reliefRomance:[s('reliefBreath',118,272,-28,.55),s('reliefBreath',346,281,29,.58),s('reliefSilverEucalyptus',211,323,-14,.57)],
 reliefWoodland:[s('reliefDaisy',200,190,-7,.72),s('reliefBerry',302,316,22,.65),s('reliefBreath',154,309,-18,.65)],
 reliefWedding:[s('reliefWhiteRose',203,250,-9,.94),s('reliefGardenia',281,230,11,.91),s('reliefBreath',120,273,-22,.59),s('reliefBreath',344,274,21,.59)],
 reliefVintage:[s('reliefDriedRose',272,214,12,.86),s('reliefBunnyTail',192,310,-16,.58),s('reliefWheat',313,310,20,.58)],
 reliefButterflies:[s('reliefCosmos',272,181,12,.82),s('reliefForgetMeNot',218,284,-13,.60),s('reliefDaisy',151,269,-21,.76)],
 mixedBotanical:[s('reliefPeony',274,209,12,.86),s('reliefBreath',119,279,-21,.59),s('reliefBreath',351,289,22,.58)]
};
for(const [id,stems] of Object.entries(foregroundFill))curatedPresets[id].layout.push(...stems);

// Preserve focal rose layering in the dense botanical collections.
for(const id of ['reliefRomance','reliefWedding'])for(const stem of curatedPresets[id].layout){if(['reliefRose','reliefWhiteRose','reliefGardenia','reliefMagnolia'].includes(stem[0]))stem[5]=Math.round(stem[5]*.87*100)/100;}

// Final authored gift compositions: the product roster is preserved, but
// independently placed focal flowers form a continuous volume around it.
// The back-to-front painter order is intentional. No later clearance pass
// may override these placements. Existing saved designs retain their stems.
const giftProfiles={
 beautyRadiantRitual:{flowers:['reliefWhiteRose','reliefCosmos','reliefMagnolia'],poses:[[137,192,-14,.86],[245,151,4,.93],[341,201,16,.82],[128,292,-13,.81],[235,257,3,.85],[337,304,20,.82]],lean:-8},
 beautyGlowEdit:{flowers:['reliefRose','reliefPeony','reliefWhiteRose'],poses:[[140,179,-17,.89],[240,144,3,.96],[339,190,16,.84],[126,284,-14,.86],[232,246,-5,.89],[344,298,20,.83]],lean:0},
 beautySoftSculpt:{flowers:['reliefGardenia','reliefWhiteRose','reliefMagnolia'],poses:[[132,190,-18,.88],[246,145,5,.97],[346,190,16,.86],[128,289,-14,.84],[235,252,-4,.88],[343,300,21,.81]],lean:5},
 beautyVanity:{flowers:['reliefGardenia','reliefWhiteRose','reliefPeony'],poses:[[135,198,-16,.91],[246,151,5,.9],[343,197,17,.82],[127,292,-14,.84],[233,254,-5,.86],[341,307,20,.82]],lean:8},
 beautySpa:{flowers:['reliefGardenia','reliefLisianthus','reliefDaisy'],poses:[[139,187,-14,.86],[238,145,2,.9],[339,190,15,.86],[119,287,-13,.83],[232,250,-4,.87],[348,297,19,.82]],lean:-7},
 beautySelfCare:{flowers:['reliefRose','reliefPeony','reliefCamellia'],poses:[[132,191,-16,.88],[245,145,4,.87],[342,195,17,.85],[125,287,-15,.85],[232,250,-4,.88],[344,300,21,.86]],lean:7},
 beautyGlamKit:{flowers:['reliefDriedRose','reliefDahlia','reliefCarnation'],poses:[[135,189,-18,.86],[245,145,4,.94],[340,193,17,.87],[125,286,-14,.82],[233,250,-5,.86],[344,296,19,.87]],lean:-6},
 beautyRose:{flowers:['reliefRose','reliefPeony','reliefWhiteRose'],poses:[[116,165,-25,.98],[364,174,24,.94],[240,151,3,.96],[124,269,-17,.88],[351,275,20,.88],[235,253,-6,.96],[240,345,9,.78]],lean:0},
 beautyNoir:{flowers:['reliefDriedRose','reliefWhiteRose','reliefGardenia'],poses:[[122,193,-18,.92],[350,191,19,.91],[238,142,3,1.03],[231,248,-5,.92],[121,290,-16,.85],[351,290,17,.87],[240,347,6,.82]],lean:-5},
 beautyEyes:{flowers:['reliefMarigold','reliefAnemone','reliefWhiteRose'],poses:[[119,174,-21,.9],[358,174,21,.9],[240,151,2,1.0],[125,266,-15,.84],[352,264,18,.86],[234,251,-5,.9],[188,337,-12,.82],[290,334,12,.82]],lean:0},
 giftChocolateHeart:{flowers:['reliefRose','reliefPeony','reliefWhiteRose'],poses:[[135,237,-13,.91],[240,192,3,1.11],[345,239,14,.91],[173,327,-13,.91],[308,328,13,.91]],lean:0},
 giftSweetBouquet:{flowers:['reliefDriedRose','reliefRanunculus','reliefDaisy'],poses:[[124,189,-16,.85],[241,144,3,1.03],[352,189,17,.85],[116,274,-14,.84],[192,248,-5,.85],[287,249,5,.85],[363,283,16,.84]],lean:-5},
 giftJewels:{flowers:['reliefRose','reliefGardenia','reliefWhiteRose'],poses:[[137,191,-15,.88],[241,148,3,.92],[342,193,16,.92],[239,257,-5,.97],[129,295,-14,.9],[350,298,18,.9]],lean:4}
};
const isGiftProduct=id=>id.startsWith('makeup')||id.startsWith('gift');
// Different floral-design families; each has a distinct outline and front bed.
// Coordinates are authored in the 480x600 stage, not random variations.
const giftFamilies={
 beautyRadiantRitual:'fan',beautyGlowEdit:'crescent',beautySoftSculpt:'column',beautyVanity:'asymmetric',
 beautySpa:'column',beautySelfCare:'round',beautyGlamKit:'diagonal',beautyRose:'fan',
 beautyNoir:'column',beautyEyes:'asymmetric',giftChocolateHeart:'heart',giftSweetBouquet:'fan',giftJewels:'crescent'
};
function floralBed(family,a,b,c,d){
 const f='reliefFern',r='reliefRuscus',o='reliefOlive',i='reliefIvy',q='reliefBreath';
 const make=rows=>rows.map(row=>s(...row));
 const beds={
 fan:[
 [[f,83,168,-53,.98],[r,396,168,53,.98],[o,132,113,-35,.88],[f,344,115,35,.88],[a,169,145,-22,.98],[b,240,105,0,.98],[c,311,145,22,.98],[c,89,224,-30,.91],[a,389,224,30,.91],[b,181,220,-12,.94],[a,299,220,13,.94],[q,240,201,0,.78]],
 [[i,106,289,-33,.85],[r,374,288,33,.85],[a,146,323,-18,1.03],[b,224,355,-4,.98],[c,332,323,18,1.03],[q,291,361,14,.76],[i,240,389,0,.8]]],
 crescent:[
 [[f,96,115,-31,1.06],[o,137,83,-25,.88],[r,102,189,-35,1.0],[a,140,135,-20,.92],[b,100,224,-30,1.04],[c,144,279,-14,1.03],[a,191,313,-8,1.06],[b,272,320,8,.95],[r,355,300,40,.88],[q,386,240,40,.68],[c,181,207,-13,.83],[q,288,220,10,.65]],
 [[a,112,282,-26,.97],[c,157,339,-17,1.08],[b,229,373,0,1.02],[a,310,350,17,.91],[i,366,315,37,.78],[q,190,381,-10,.74]]],
 column:[
 [[f,192,99,-14,1.04],[r,280,98,14,1.03],[a,239,103,0,.92],[b,166,164,-13,1.0],[c,310,164,14,1.0],[f,139,217,-23,.92],[o,343,219,22,.9],[a,172,244,-9,.99],[b,304,240,9,.99],[c,239,295,0,.96],[q,237,171,0,.76]],
 [[i,145,312,-23,.75],[r,333,313,23,.75],[a,171,334,-14,1.02],[b,240,364,0,1.08],[c,309,334,14,1.02],[q,238,395,2,.72]]],
 asymmetric:[
 [[f,105,168,-43,.97],[r,359,118,34,1.1],[o,391,165,44,.87],[a,318,114,16,.99],[c,247,151,7,.96],[b,367,202,25,1.06],[a,291,213,15,1.05],[c,186,200,-17,.87],[b,110,250,-30,.92],[a,168,286,-18,1.02],[q,254,269,8,.72]],
 [[i,107,312,-35,.88],[a,148,345,-18,1.04],[b,216,369,-8,1.05],[c,292,349,13,.99],[a,360,316,30,.85],[q,250,393,5,.74]]],
 diagonal:[
 [[f,90,130,-42,1.07],[o,139,94,-27,.85],[a,135,144,-22,1.01],[b,197,183,-10,1.02],[c,262,228,8,1.06],[a,331,275,22,1.05],[r,397,313,43,.97],[b,105,221,-31,.91],[c,165,268,-17,.99],[a,304,176,20,.80],[q,235,284,8,.74]],
 [[i,107,309,-31,.79],[b,152,325,-22,.97],[a,211,347,-8,1.03],[c,284,371,11,1.05],[b,355,361,27,.93],[q,385,327,31,.65]]],
 round:[
 [[f,103,196,-34,.88],[r,377,196,34,.88],[o,166,141,-25,.84],[f,314,141,25,.84],[a,173,151,-14,1.04],[b,307,151,14,1.04],[c,240,124,0,.94],[c,111,234,-22,1.04],[b,369,234,22,1.04],[a,186,230,-10,1.02],[c,294,230,10,1.02],[q,240,211,0,.76]],
 [[i,103,308,-31,.8],[r,377,308,31,.8],[a,140,333,-18,1.06],[b,213,351,-7,1.08],[c,285,351,7,1.08],[a,340,333,18,1.06],[q,240,390,0,.72]]],
 heart:[
 [[f,116,172,-38,.88],[r,364,172,38,.88],[a,152,125,-15,1.05],[b,328,125,15,1.05],[c,100,201,-25,.99],[a,380,201,25,.99],[b,199,172,-12,.94],[b,281,172,12,.94],[c,144,278,-16,1.03],[a,336,278,16,1.03],[q,240,230,0,.76]],
 [[i,117,305,-30,.81],[a,157,333,-17,1.06],[b,205,365,-6,1.07],[c,275,365,6,1.07],[a,323,333,17,1.06],[q,240,395,0,.69],[q,213,290,-13,.69],[q,269,289,14,.67],[c,240,324,2,.74]]]
 };
 const [rear,fore]=beds[family];return [make(rear),make(fore)];
}
function giftPose(family,pose){
 let [x,y,a,z]=pose;
 if(family==='column'){x=240+(x-240)*.80;y=245+(y-245)*1.03;z*=.95;}
 if(family==='fan'){x=240+(x-240)*1.04;y-=Math.abs(x-240)*.13;}
 if(family==='crescent'){y+=Math.max(0,x-240)*.18;a+=x<240?-5:4;}
 if(family==='asymmetric'){y-=Math.max(0,x-240)*.23;a+=5;}
 if(family==='diagonal'){y+=Math.max(-24,Math.min(24,(x-240)*.20));a+=4;}
 if(family==='heart'){y+=Math.abs(x-240)*.08;}
 return [Math.round(Math.max(110,Math.min(365,x))),Math.round(Math.max(140,Math.min(350,y))),a,Math.round(z*100)/100];
}
for(const [id,profile] of Object.entries(giftProfiles)){
 const preset=curatedPresets[id],products=preset.layout.filter(row=>isGiftProduct(row[0]));
 if(products.length!==profile.poses.length)throw Error('Gift composition roster mismatch: '+id);
 const [a,b,c]=profile.flowers,d=profile.lean;
 const family=giftFamilies[id], [rear,fore]=floralBed(family,a,b,c,d);
 const faces=products.map((row,i)=>s(row[0],...giftPose(family,profile.poses[i])));
 preset.layout.splice(0,preset.layout.length,...rear,...faces,...fore);preset.authoredDepth=true;preset.compositionFamily=family;
}
const basket=curatedPresets.beautyBasket,basketProducts=basket.layout.filter(row=>isGiftProduct(row[0]));
const basketPoses={
 makeupSettingSpray:[153,312,-11,.85],makeupFoundation:[239,305,3,.97],makeupConcealer:[324,309,17,.83],
 makeupPowder:[145,365,-12,.81],makeupLoosePowder:[334,365,13,.84],makeupPowderBrush:[288,328,20,.77],
 makeupLipBalm:[191,390,-13,.73],makeupSponge:[288,391,13,.77]
};
basket.layout.splice(0,basket.layout.length,
 s('reliefFern',120,233,-26,1.03),s('reliefRuscus',359,237,29,1.04),s('reliefOlive',174,171,-17,1.02),s('reliefBreath',304,183,17,.87),s('reliefGardenia',117,274,-20,.84),s('reliefWhiteRose',357,275,20,.86),s('reliefFern',118,325,-31,.9),s('reliefRuscus',359,326,31,.91),s('reliefGardenia',190,321,-13,1.05),s('reliefWhiteRose',290,318,14,1.02),s('reliefIvy',241,355,-4,.95),s('reliefBreath',168,349,-18,.74),
 ...basketProducts.map(row=>s(row[0],...basketPoses[row[0]])),
 s('reliefWhiteRose',111,382,-17,.87),s('reliefGardenia',226,380,-4,.92),s('reliefPeony',369,383,17,.86),s('reliefIvy',154,401,-26,.74),s('reliefRuscus',328,403,23,.76));
basket.authoredDepth=true;basket.compositionFamily='basket';
