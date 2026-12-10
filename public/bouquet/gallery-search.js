// Pure gallery filtering; shared lychee is one identity in both static collections.
function normalizeSearch(value){return String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
const aliases=Object.freeze({
 makeupLipButter:'lip butter balm squeeze tube',makeupBronzer:'bronzer contour powder compact',makeupSunscreen:'sunscreen sun cream spf',makeupToner:'facial toner essence milky skincare',makeupAtomizer:'travel perfume atomiser fragrance',makeupGuaSha:'gua sha facial roller rose quartz',giftChocolateStrawberry:'chocolate dipped covered strawberry strawberries fruit',giftTruffleBox:'heart truffle chocolate box praline',
  makeupLipOil:'tinted lip oil lip treatment',makeupContourDuo:'dual ended contour sculpt bronzer brush',makeupCreamBlush:'cream blush stick cheek rouge',makeupBrowPomade:'brow pomade eyebrow pot angled brush',makeupGlowDuo:'blush highlighter duo face palette glow',makeupCushion:'cushion foundation compact makeup puff',makeupJellyTint:'jelly cheek tint gel stick',makeupBrowGel:'brow setting gel eyebrow styling',
  "breath": "babys breath baby breath gypsophila",
  "bunny": "rabbit hare",
  "lopBunny": "rabbit bunny lop hare",
  "lychee": "litchi leechee fruit",
  "watermelon": "water melon fruit slice wedge tarbooz tarbuj",
  watermelonHalf:"water melon fruit half moon slice tarbooz tarbuj",watermelonQuarter:"water melon fruit quarter triangle wedge tarbooz tarbuj",watermelonWhole:"water melon full whole uncut fruit tarbooz tarbuj",
  giftRasmalai:"ras malai rassmalai indian sweet mithai chhena",giftWatermelonSlushie:"water melon slush frozen drink juice ice tarbooz",giftCheese:"cheddar swiss cheese wedge",giftChilli:"chili pepper mirch red chilli",giftPizza:"vegetarian pizza slice capsicum mushroom olive",giftVeggieFingers:"burger king bk veggie strips vegetable fingers crispy snack",giftHeels:"high heel heels stilettos shoes pink bow pumps footwear",giftJeans:"blue jeans denim pants trousers casual clothing",giftTrousers:"tailored trousers pants slacks formal beige clothing",
  "ladybird": "ladybug lady beetle",
  "bumblebee": "bumble bee",
  "honeybee": "honey bee",
  "morpho": "blue butterfly",
  "rosyMaple": "rosy maple moth",
  "luna": "moon moth",
  "firefly": "lightning bug glowworm",
  "fawn": "baby deer",
  "fox": "sleeping fox",
  "robin": "bird",
  "duckling": "baby duck",
  "dormouse": "mouse",
  "monstera": "swiss cheese plant",
  "lilyValley": "lily of the valley","makeupSponge":"beauty blender sponge","makeupEyeshadow":"eye shadow palette makeup","makeupMascara":"lash mascara spoolie","makeupCurler":"lash curler","makeupPowderBrush":"blush brush foundation brush","makeupEyeBrush":"eye shadow blending brush","makeupPerfume":"fragrance scent perfume","makeupLipGloss":"lip oil gloss","makeupSettingSpray":"fixing mist setting spray","makeupNailPolish":"nail varnish lacquer","giftFoilPraline":"gold wrapped chocolate bonbon truffle","giftWaferBar":"chocolate candy bar","giftMacarons":"macaron macaroon dessert","giftRingBox":"jewelry jewellery ring velvet box","giftNecklace":"jewelry jewellery pendant","giftEarrings":"jewelry jewellery pearl earrings","giftBracelet":"jewelry jewellery gemstone bangle","makeupHeadband":"skincare spa hair band","makeupMirror":"compact mirror pocket mirror","makeupPouch":"cosmetic bag makeup case"
});
export function matchesAsset(asset,category,query){
 const {kind,assetType,assetName}=asset,group=asset.category;
 const dimensional=assetType==='stem'&&(group.startsWith('3D ')||['lychee','watermelon','watermelonHalf','watermelonQuarter','watermelonWhole'].includes(kind));
 const original=assetType==='stem'&&!group.startsWith('3D ')&&!['Makeup & beauty','Sweet & keepsake gifts'].includes(group);
 const living=assetType==='creature'||assetType==='ornament';
 const categoryMatch=category==='All'||(category==='2D assets'?original:category==='3D assets'?dimensional:category==='Living assets'?living:category==='Living creatures'?assetType==='creature':category==='3D greenery'?group===category||['lychee','watermelon','watermelonHalf','watermelonQuarter','watermelonWhole'].includes(kind):group===category);
 if(!categoryMatch)return false;
 const source=kind.startsWith('relief')?kind.slice(6,7).toLowerCase()+kind.slice(7):kind;
 const haystack=normalizeSearch([assetName,kind,source,group,aliases[kind],aliases[source],dimensional?'3D dimensional':'',original?'2D original':'',living?'living animated':''].filter(Boolean).join(' '));
 return normalizeSearch(query).split(' ').every(token=>haystack.includes(token));
}
