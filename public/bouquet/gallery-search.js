// Pure gallery filtering; shared lychee is one identity in both static collections.
function normalizeSearch(value){return String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
const aliases=Object.freeze({
  "breath": "babys breath baby breath gypsophila",
  "bunny": "rabbit hare",
  "lopBunny": "rabbit bunny lop hare",
  "lychee": "litchi leechee fruit",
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
  "lilyValley": "lily of the valley"
});
export function matchesAsset(asset,category,query){
 const {kind,assetType,assetName}=asset,group=asset.category;
 const dimensional=assetType==='stem'&&(group.startsWith('3D ')||kind==='lychee');
 const original=assetType==='stem'&&!group.startsWith('3D ');
 const living=assetType==='creature'||assetType==='ornament';
 const categoryMatch=category==='All'||(category==='2D assets'?original:category==='3D assets'?dimensional:category==='Living assets'?living:category==='Living creatures'?assetType==='creature':category==='3D greenery'?group===category||kind==='lychee':group===category);
 if(!categoryMatch)return false;
 const source=kind.startsWith('relief')?kind.slice(6,7).toLowerCase()+kind.slice(7):kind;
 const haystack=normalizeSearch([assetName,kind,source,group,aliases[kind],aliases[source],dimensional?'3D dimensional':'',original?'2D original':'',living?'living animated':''].filter(Boolean).join(' '));
 return normalizeSearch(query).split(' ').every(token=>haystack.includes(token));
}
