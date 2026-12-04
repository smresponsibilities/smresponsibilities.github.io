// Presets are authored in back-to-front order, with silhouettes and scale varied.
export const presetNames={romance:'Classic romance',spring:'Pink spring',sunshine:'Sunshine',lavenderDream:'Lavender dreams',wildflower:'Wildflower meadow',bridal:'Bridal elegance',minimal:'Japanese minimal',tropical:'Tropical',autumn:'Autumn',eternal:'Eternal bouquet',festive:'Indian festive',cascade:'Cascading'};
const s=(id,x,y,angle=0,scale=.78)=>[id,x,y,angle,null,scale];
export const extraPresets={
 romance:[s('fern',105,177,-33),s('ruscus',366,183,28),s('breath',137,154,-17),s('breath',320,140,18),s('breath',240,200,0),s('rose',166,177,-16,.96),s('rose',280,145,17,1.04),s('rose',359,237,20,.92),s('rose',113,260,-22,.94),s('rose',240,246,-5,1.15),s('rose',178,328,-15,.98),s('rose',315,325,18,1),s('breath',224,344,6,.61)],
 spring:[s('ruscus',94,195,-27),s('sweetPea',320,112,18),s('sweetPea',144,155,-24),s('tulip',239,120,4),s('tulip',353,187,22),s('tulip',110,220,-27),s('peony',190,230,-16,.91),s('peony',300,265,12,.91),s('tulip',153,313,-18),s('peony',234,325,6,.83),s('forgetMeNot',378,293,18,.72)],
 sunshine:[s('fern',101,192,-35),s('ruscus',365,185,34),s('chamomile',164,127,-18),s('chamomile',337,149,19),s('sunflower',230,143,1,1.04),s('sunflower',124,231,-18,.95),s('sunflower',343,236,14,1),s('daisy',200,243,-10,.85),s('sunflower',242,320,9,.95),s('daisy',151,333,-16,.77),s('chamomile',342,327,25,.73)],
 lavenderDream:[s('lavender',123,133,-22,.84),s('lavender',345,118,25,.85),s('silverEucalyptus',91,238,-30),s('silverEucalyptus',387,245,32),s('hydrangea',211,183,4,.93),s('hydrangea',323,254,13,.86),s('whiteRose',135,253,-15,.93),s('whiteRose',221,294,0,.91),s('lavender',166,320,-15,.66),s('forgetMeNot',326,329,19,.69)],
 wildflower:[s('wheat',112,153,-26),s('fern',374,155,32),s('delphinium',246,105,10,.73),s('queenAnne',169,169,-15,.78),s('cosmos',330,176,19,.85),s('daisy',109,238,-22,.79),s('cosmos',227,245,-7,.91),s('chamomile',352,251,19,.82),s('daisy',171,317,-14,.76),s('scabiosa',281,318,11,.88),s('forgetMeNot',377,313,27,.66)],
 bridal:[s('silverEucalyptus',94,177,-34),s('ruscus',375,183,31),s('queenAnne',161,146,-18),s('whiteRose',267,138,10,.94),s('gardenia',137,224,-16,.95),s('magnolia',243,220,0,.97),s('ranunculus',355,229,17,.79),s('gardenia',182,311,-10,1),s('whiteRose',305,319,18,.96),s('pearls',240,350,0,.7)],
 minimal:[s('monstera',159,226,-31,.72),s('calla',225,153,-9,1.02),s('orchid',323,232,24,.91)],
 tropical:[s('monstera',98,205,-38,.92),s('monstera',383,213,32,.89),s('birdParadise',236,120,4,.87),s('anthurium',133,232,-15,.86),s('protea',260,217,7,.98),s('orchid',352,281,17,.91),s('hibiscus',172,319,-15,.85),s('anthurium',284,326,15,.74)],
 autumn:[s('wheat',101,153,-33),s('seedPods',369,165,27),s('goldenrod',234,128,7,.8),s('dahlia',161,208,-12,.96),s('marigold',319,193,12,.91),s('zinnia',114,285,-25,.8),s('dahlia',243,290,-4,.98),s('marigold',355,311,24,.8),s('berry',204,338,12,.66)],
 eternal:[s('pampas',126,123,-28,.94),s('pampas',347,130,29,.9),s('wheat',240,105,3,.8),s('driedLavender',104,240,-32),s('bunnyTail',352,238,24),s('driedRose',170,216,-14,.98),s('strawflower',292,212,13,.92),s('driedRose',228,300,-3,1),s('craspedia',138,318,-19,.85),s('bunnyTail',338,330,22,.72)],
 festive:[s('ruscus',109,169,-30),s('jasmine',364,153,24),s('lotus',240,148,0,1.05),s('marigold',135,225,-17,.87),s('marigold',345,230,14,.9),s('jasmine',239,245,3,.85),s('lotus',234,309,-5,.96),s('marigold',137,323,-20,.84),s('marigold',343,322,19,.85)],
 cascade:[s('ivy',113,174,-33,.9),s('ruscus',361,162,27),s('orchid',237,135,0,.93),s('whiteRose',152,217,-16,.96),s('orchid',321,216,16,.9),s('whiteRose',237,269,-4,1),s('orchid',305,333,22,.78),s('trailingVine',185,352,165,.83),s('ivy',285,380,168,.73)]
};

// Small secondary stems fill negative space behind focal flowers, not over their faces.
// Minimal deliberately remains sparse and all original studio presets remain untouched.
const filler={
 romance:[s('silverEucalyptus',76,205,-36,.64),s('ivy',397,260,34,.63),s('breath',205,115,-7,.75),s('waxflower',103,298,-26,.62),s('breath',354,350,23,.6)],
 spring:[s('fern',77,217,-38,.66),s('forgetMeNot',208,107,-9,.57),s('silverEucalyptus',402,238,32,.59),s('sweetPea',280,325,14,.58),s('waxflower',105,345,-27,.6)],
 sunshine:[s('goldenrod',90,155,-34,.62),s('ruscus',394,272,31,.65),s('chamomile',282,104,10,.66),s('daisy',92,309,-30,.61),s('fern',278,350,30,.58)],
 lavenderDream:[s('queenAnne',194,121,-13,.52),s('fern',70,273,-34,.56),s('forgetMeNot',367,152,24,.59),s('lavender',280,91,10,.63),s('hydrangea',243,351,2,.64)],
 wildflower:[s('sweetPea',80,179,-36,.65),s('jasmine',298,128,15,.66),s('goldenrod',403,226,30,.62),s('fern',114,338,-36,.59),s('cosmos',324,351,20,.63)],
 bridal:[s('queenAnne',242,98,0,.62),s('fern',81,252,-34,.62),s('jasmine',393,269,28,.72),s('gardenia',240,349,-4,.65),s('silverEucalyptus',314,350,33,.56)],
 tropical:[s('ruscus',85,140,-35,.7),s('birdParadise',363,129,25,.68),s('orchid',125,313,-28,.57),s('monstera',323,365,32,.65)],
 autumn:[s('berry',88,218,-32,.57),s('wheat',393,246,33,.65),s('goldenrod',295,101,12,.63),s('marigold',178,350,-12,.7),s('seedPods',317,356,20,.53)],
 eternal:[s('wheat',83,213,-32,.64),s('bunnyTail',393,227,35,.66),s('driedLavender',291,103,17,.65),s('strawflower',91,291,-25,.61),s('seedPods',293,354,24,.59)],
 festive:[s('fern',85,246,-35,.62),s('jasmine',175,106,-15,.66),s('jasmine',307,108,15,.66),s('marigold',89,295,-26,.64),s('ruscus',384,319,33,.63)],
 cascade:[s('ivy',78,245,-42,.66),s('queenAnne',181,99,-15,.61),s('jasmine',385,257,36,.6),s('trailingVine',214,393,167,.63)]
};
for(const [id,secondary] of Object.entries(filler))extraPresets[id]=[...secondary,...extraPresets[id]];
