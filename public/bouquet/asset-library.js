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
