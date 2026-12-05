// Cultural associations, not universal meanings. Source: RHS and NYBG flower-language references.
export const occasions={
 romance:['rose','peony','ranunculus','tulip','whiteRose','driedRose','carnation','heartPick','loveLetter','waxSeal'],
 gratitude:['hydrangea','sweetPea','daisy','chamomile','pinkLily','sunflower','giftTag'],
 wedding:['whiteRose','lily','lilySpray','gardenia','magnolia','jasmine','breath','calla','pearls','laceOverlay'],
 celebration:['sunflower','marigold','zinnia','gerbera','cosmos','dahlia','goldenrod','hangingStars','chocolate'],
 sympathy:['whiteRose','lily','chrysanthemum','iris','statice','eucalyptus','whiteRose'],
 nature:['fern','ruscus','olive','ivy','monstera','trailingVine','lavender','wheat','seedPods','bunnyTail']
};
export const meanings={rose:'Red rose: love in Victorian flower language.',lavender:'Lavender: devotion in one RHS educational guide; meanings vary by source.',sunflower:'Sunflower: adoration and dedication in one RHS educational guide.',whiteRose:'White rose: historical associations include innocence, among other meanings.',anemone:'Anemone: withered hope in one Victorian flower dictionary.'};
export function baseAsset(id){return id.startsWith('relief')?id.slice(6,7).toLowerCase()+id.slice(7):id;}
export function matchesOccasion(asset,occasion){return occasion==='all'||(asset.assetType==='stem'&&!!occasions[occasion]?.includes(baseAsset(asset.kind)));}

// A recipient card derives only from existing visible stems; no additional
// private payload or universal claims about the meaning of a flower.
export function bouquetMeanings(kinds){return [...new Set(kinds.map(baseAsset))].filter(k=>Object.hasOwn(meanings,k)).map(k=>meanings[k]);}

const records={daisy:['Daisy-like bloom','Innocence','निष्कपटता','Inocencia','無邪気'],forgetMeNot:['Myosotis','Lasting love','स्थायी प्रेम','Amor duradero','変わらぬ愛'],freesia:['Freesia','Friendship','मित्रता','Amistad','友情'],lily:['Lilium','Modesty and purity','विनम्रता और पवित्रता','Modestia y pureza','謙虚さと純粋さ'],orchid:['Orchidaceae','Elegance and long life','गरिमा और दीर्घायु','Elegancia y longevidad','優雅さと長寿'],pansy:['Viola','Thoughtfulness','विचारशीलता','Consideración','思いやり'],peony:['Paeonia','Shyness','संकोच','Timidez','恥じらい'],ranunculus:['Ranunculus','Attractiveness','आकर्षण','Atractivo','魅力'],snowdrop:['Galanthus','Hope','आशा','Esperanza','希望'],goldenrod:['Solidago','Encouragement','प्रोत्साहन','Ánimo','励まし'],sweetPea:['Lathyrus','Parting and gentle pleasure','विदाई और कोमल आनंद','Despedida y placer sereno','別れとささやかな喜び'],ivy:['Hedera','Fidelity','निष्ठा','Fidelidad','誠実'],olive:['Olea','Peace after difficulty','कठिनाई के बाद शांति','Paz tras la dificultad','苦難の後の平和'],magnolia:['Magnolia','Perseverance','दृढ़ता','Perseverancia','忍耐'],dahlia:['Dahlia','Devotion to another','समर्पण','Entrega a otra persona','献身'],rose:['Rosa','Love (red rose)','प्रेम (लाल गुलाब)','Amor (rosa roja)','愛（赤いバラ）'],whiteRose:['Rosa','Innocence (white rose)','निष्कपटता (सफेद गुलाब)','Inocencia (rosa blanca)','無垢（白いバラ）'],lavender:['Lavandula','Devotion','समर्पण','Devoción','献身'],sunflower:['Helianthus','Adoration and dedication','आदर और समर्पण','Adoración y entrega','敬愛と献身'],anemone:['Anemone','Lost hope','खोई हुई आशा','Esperanza perdida','失われた希望']};
export const meaningSource={rhs:'https://www.rhs.org.uk/education-learning/school-gardening/resources/curriculum-linked/the-meaning-of-flowers',history:'https://www.rhs.org.uk/education-learning/libraries-at-rhs/articles/the-language-of-flowers',nybg:'https://libguides.nybg.org/c.php?g=655076&p=4597819'};
for(const [key,row] of Object.entries(records))if(!Object.hasOwn(meanings,key))meanings[key]=row[0]+': '+row[1]+' (historical association).';
export function meaningDetails(kind,locale='en'){const key=baseAsset(kind),row=records[key];if(!row)return null;const lang={en:1,hi:2,es:3,ja:4}[locale]||1;return {name:row[0],meaning:row[lang],source:['olive','magnolia','dahlia'].includes(key)?meaningSource.nybg:['ivy','anemone'].includes(key)?meaningSource.history:meaningSource.rhs};}
export function localizedMeanings(kinds,locale='en'){return [...new Set(kinds.map(baseAsset))].map(k=>meaningDetails(k,locale)).filter(Boolean);}
