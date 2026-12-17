#!/usr/bin/env python3
"""Build CC0 photo-derived game assets; verify upstream bytes before processing.

Python 3.12, Pillow 12.3.0, numpy 2.3.5, scipy 1.17.0, DejaVu fonts.
Usage: python scripts/build-gem-bluff-runtime-assets.py OUTPUT_DIR [--social-only]
"""
import hashlib, io, json, sys, urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

out=Path(sys.argv[1] if len(sys.argv)>1 else 'gem-bluff-photo-output')
out.mkdir(parents=True,exist_ok=True)
sources={
 'candy':dict(url='https://upload.wikimedia.org/wikipedia/commons/1/12/Smarties-UK-Candies.jpg',page='https://commons.wikimedia.org/wiki/File:Smarties-UK-Candies.jpg',author='Evan-Amos',license='CC0-1.0',sha256='ca33f798ab8b80d1e9708ffcbb7c25e969cecfc205849952afb4e9529ff74a2a',dimensions=[3760,1720]),
 'wood':dict(url='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/wood_table_001/wood_table_001_diff_4k.jpg',page='https://polyhaven.com/a/wood_table_001',author='Dimitrios Savva / Rico Cilliers',license='CC0-1.0',sha256='5da68c7ebe8732f029ecbd602cb0d86d2a271e32539df953a0f10efa052b9516',dimensions=[4096,4096])
}
palette={'red':'C32F37','yellow':'E9B82B','green':'41934F','blue':'277DB4','purple':'8354A3','orange':'DF7833'}
def fetch(name):
    s=sources[name]
    req=urllib.request.Request(s['url'],headers={'User-Agent':'GemBluffAssetBuild/1.0 (https://github.com/smresponsibilities/smresponsibilities.github.io; CC0 asset reproduction)'})
    with urllib.request.urlopen(req,timeout=45) as r: data=r.read(50_000_001)
    assert len(data)<=50_000_000 and hashlib.sha256(data).hexdigest()==s['sha256'],name+' source hash mismatch'
    im=Image.open(io.BytesIO(data)).convert('RGB')
    assert list(im.size)==s['dimensions']
    return im
def extract_red(photo):
    w,h=photo.size
    box=(198,61,318,143)
    crop=photo.crop(tuple(round(n*(w/1000 if i%2==0 else h/457)) for i,n in enumerate(box)))
    a=np.asarray(crop).astype(np.float32)/255
    labels,n=ndimage.label(a.max(axis=2)-a.min(axis=2)>.055)
    sizes=np.bincount(labels.ravel());sizes[0]=0
    assert n and sizes.max()>500
    mask=ndimage.binary_closing(ndimage.binary_fill_holes(labels==sizes.argmax()),iterations=2)
    ys,xs=np.where(mask)
    assert xs.min()>=2 and ys.min()>=2 and xs.max()<=crop.width-3 and ys.max()<=crop.height-3
    dist=ndimage.distance_transform_edt(mask)-ndimage.distance_transform_edt(~mask)
    alpha=np.clip(.5+dist/3,0,1)
    fg=np.clip((a-(1-alpha[...,None]))/np.maximum(alpha[...,None],.01),0,1)
    rgba=np.uint8(np.dstack([fg,alpha])*255+.5)
    sprite=Image.fromarray(rgba,'RGBA').crop((xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3))
    sprite.thumbnail((440,360),Image.Resampling.LANCZOS)
    master=Image.new('RGBA',(512,512));master.alpha_composite(sprite,((512-sprite.width)//2,(512-sprite.height)//2))
    return master
def linear(x): return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
def srgb(x):
    x=np.clip(x,0,1)
    return np.where(x<=.0031308,12.92*x,1.055*x**(1/2.4)-.055)
def recolor(master):
    a=np.asarray(master).astype(np.float32)/255
    rgb=linear(a[:,:,:3]);alpha=a[:,:,3];interior=alpha>.98
    red=rgb[:,:,0];neutral=np.min(rgb,axis=2)
    shade=np.clip(red/np.median(red[interior]),.20,1.48)
    relative=neutral/np.maximum(red,1e-6)
    spec=np.clip((relative-np.median(relative[interior]))*.50,0,.22)
    dist=ndimage.distance_transform_edt(alpha>.5)
    spec*=np.clip(dist/7,0,1);shade*=1-.12*(1-np.clip(dist/5,0,1))
    result={}
    for name,h in palette.items():
        target=linear(np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],np.float32))
        color=target[None,None,:]*shade[:,:,None]
        color=color*(1-spec[:,:,None])+spec[:,:,None]
        rgba=np.dstack((srgb(color),alpha));rgba[alpha==0,:3]=0
        image=Image.fromarray(np.uint8(np.clip(rgba,0,1)*255+.5),'RGBA')
        assert np.array_equal(np.asarray(image)[:,:,3],np.asarray(master)[:,:,3])
        result[name]=image.crop(image.getbbox())
    return result
def build_runtime_assets():
    sprites=recolor(extract_red(fetch('candy')))
    wood=fetch('wood')
    wood.thumbnail((1024,1024),Image.Resampling.LANCZOS)
    wood=wood.rotate(90,expand=True)
    for scale in (1,2):
        cell=48*scale
        suffix='' if scale==1 else '-2x'
        atlas=Image.new('RGBA',(6*cell,cell))
        for i,sprite in enumerate(sprites.values()):
            tile=sprite.copy()
            tile.thumbnail((44*scale,44*scale),Image.Resampling.LANCZOS)
            atlas.alpha_composite(tile,(i*cell+(cell-tile.width)//2,(cell-tile.height)//2))
        atlas.save(out/f'photo-atlas{suffix}.webp',quality=78,method=6)
        wood.resize((128*scale,128*scale),Image.Resampling.LANCZOS).save(out/f'photo-walnut{suffix}.webp',quality=76,method=6)

def build_social_card(asset_dir):
    atlas=Image.open(asset_dir/'photo-atlas-2x.webp').convert('RGBA')
    cell=atlas.height
    wood=Image.open(asset_dir/'photo-walnut-2x.webp').convert('RGB')
    im=Image.new('RGB',(1200,630),'#d9d7ca')
    d=ImageDraw.Draw(im)
    fonts=Path('/usr/share/fonts/truetype/dejavu')
    def font(name,size):
        return ImageFont.truetype(str(fonts/name),size)
    d.rounded_rectangle((33,34,1166,595),radius=22,fill='#242f31',outline='#182123',width=3)
    d.line((61,36,1136,36),fill='#687371',width=2)
    d.text((79,133),'Gem Bluff',font=font('DejaVuSans-Bold.ttf',82),fill='#f5ecd6')
    d.text((84,267),'Free candy elimination game',font=font('DejaVuSans.ttf',29),fill='#f3dfb7')
    d.text((84,379),'PASS & PLAY / ONLINE / SOLO',font=font('DejaVuSansMono.ttf',23),fill='#f6c77c')
    mask=Image.new('L',(462,470))
    ImageDraw.Draw(mask).rounded_rectangle((0,0,461,469),radius=13,fill=255)
    im.paste(wood.resize((462,470),Image.Resampling.LANCZOS),(660,77),mask)
    for x in (679,901):
        d.rounded_rectangle((x,96,x+202,528),radius=7,fill='#15282e',outline='#130f0c',width=2)
        d.rectangle((x+1,98,x+201,140),fill='#d8c7a3')
    mono=font('DejaVuSansMono.ttf',19)
    d.text((780,120),'YOUR TOWER',font=mono,anchor='mm',fill='#31291f')
    d.text((1002,120),'RIVAL TOWER',font=mono,anchor='mm',fill='#31291f')
    d.rounded_rectangle((911,151,1093,516),radius=6,fill='#23434a',outline='#587479',width=2)
    d.rounded_rectangle((989,302,1015,323),radius=3,outline='#f6c77c',width=2)
    d.arc((995,291,1009,310),180,360,fill='#f6c77c',width=2)
    d.text((1002,353),'SEALED',font=mono,anchor='mm',fill='#f5ecd6')
    for i,c in enumerate((0,3,1,2)):
        tile=atlas.crop((c*cell,0,(c+1)*cell,cell))
        im.paste(tile,(780-cell//2,148+i*85),tile)
    im.save(out/'og-gem-bluff.png',optimize=True)

if '--social-only' in sys.argv[2:]:
    asset_dir=Path(__file__).resolve().parents[1]/'docs'/'gem-bluff'/'historical-card-inputs'
else:
    import numpy as np
    from scipy import ndimage
    build_runtime_assets()
    asset_dir=out
build_social_card(asset_dir)
manifest={'sources':sources,'palette':palette,'assets':{}}
for path in sorted(out.glob('*')):
    if path.suffix not in ('.png','.webp'):continue
    with Image.open(path) as img:
        manifest['assets'][path.name]={'dimensions':list(img.size),'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
(out/'asset-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps(manifest['assets']))
