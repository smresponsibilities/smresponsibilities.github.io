#!/usr/bin/env python3
"""Extract six actual candy photographs; no image synthesis or generated textures."""
import hashlib, json, urllib.request, sys, io
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
from scipy import ndimage
OUT=Path(sys.argv[1] if len(sys.argv)>1 else "photo-assets")
OUT.mkdir(parents=True,exist_ok=True)
SOURCES={
"candy":("https://upload.wikimedia.org/wikipedia/commons/1/12/Smarties-UK-Candies.jpg","https://commons.wikimedia.org/wiki/File:Smarties-UK-Candies.jpg","Evan-Amos","CC0-1.0"),
"wood":("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/wood_table_001/wood_table_001_diff_4k.jpg","https://polyhaven.com/a/wood_table_001","Dimitrios Savva / Rico Cilliers","CC0-1.0"),
"plaster":("https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/beige_wall_001/beige_wall_001_diff_4k.jpg","https://polyhaven.com/a/beige_wall_001","Dimitrios Savva / Rico Cilliers","CC0-1.0")}
def fetch(key):
    url,page,author,license=SOURCES[key]
    req=urllib.request.Request(url,headers={"User-Agent":"GemBluffAssetResearch/1.0 (https://github.com/smresponsibilities/smresponsibilities.github.io; public-domain asset build)"})
    with urllib.request.urlopen(req,timeout=45) as r:
        data=r.read(50_000_001)
    if len(data)>50_000_000: raise ValueError("source too large")
    im=Image.open(io.BytesIO(data)).convert("RGB")
    if min(im.size)<500: raise ValueError("not original-size source")
    return im,{"url":url,"page":page,"author":author,"license":license,"sha256":hashlib.sha256(data).hexdigest(),"dimensions":im.size}
# Coordinates on the 1000x457 preview of the exact 3760x1720 photograph.
BOXES={"red":(198,61,318,143),"yellow":(809,187,924,264),"green":(760,338,876,423),"blue":(721,119,838,198),"purple":(45,150,158,235),"orange":(489,116,597,195)}
def extract(im,box,color):
    w,h=im.size
    crop=im.crop(tuple(round(n*(w/1000 if i%2==0 else h/457)) for i,n in enumerate(box)))
    a=np.asarray(crop).astype(np.float32)/255
    # Neutral white background vs colored candy: identify largest colored component.
    chroma=a.max(axis=2)-a.min(axis=2)
    hsv=np.asarray(crop.convert("HSV")); hue=hsv[:,:,0]; candidate=chroma>.055
    if color=="blue": candidate &= (hue>=95)&(hue<=180)
    if color=="yellow": candidate &= (hue>=22)&(hue<=65)
    labels,count=ndimage.label(candidate)
    sizes=np.bincount(labels.ravel());sizes[0]=0
    if not count or sizes.max()<500: raise ValueError("candy not found")
    mask=ndimage.binary_fill_holes(labels==sizes.argmax())
    mask=ndimage.binary_closing(mask,iterations=2)
    ys,xs=np.where(mask)
    if xs.min()<2 or ys.min()<2 or xs.max()>crop.width-3 or ys.max()>crop.height-3: raise ValueError("crop clipping")
    # Smooth source-resolution alpha, then undo white spill at the antialiased boundary.
    dist=ndimage.distance_transform_edt(mask)-ndimage.distance_transform_edt(~mask)
    alpha=np.clip(.5+dist/3,0,1)
    fg=np.clip((a-(1-alpha[...,None]))/np.maximum(alpha[...,None],.01),0,1)
    rgba=np.uint8(np.dstack([fg,alpha])*255+.5)
    sprite=Image.fromarray(rgba,"RGBA").crop((xs.min()-2,ys.min()-2,xs.max()+3,ys.max()+3))
    sprite.thumbnail((440,360),Image.Resampling.LANCZOS)
    canvas=Image.new("RGBA",(512,512));canvas.alpha_composite(sprite,((512-sprite.width)//2,(512-sprite.height)//2))
    return canvas
manifest={}
photo,manifest["candy"]=fetch("candy")
sprites={}
for color,box in BOXES.items():
    sprite=extract(photo,box,color);sprites[color]=sprite
    sprite.save(OUT/f"{color}.png",optimize=True)
    sprite.resize((256,256),Image.Resampling.LANCZOS).save(OUT/f"{color}.webp",quality=92,method=6)
for key in ("wood","plaster"):
    image,manifest[key]=fetch(key)
    image.thumbnail((1024,1024),Image.Resampling.LANCZOS)
    if key=="wood": image=image.rotate(90,expand=True)
    image.save(OUT/f"{key}.webp",quality=88,method=6)
# Actual extracted sprites on real photographed surface, no synthetic candy pixels.
bg=Image.open(OUT/"plaster.webp").convert("RGBA").resize((1080,640))
# Lift exposure uniformly for a neutral playing surface; preserve real grain.
bg=Image.blend(bg,Image.new("RGBA",bg.size,(242,234,218,255)),.45)
wood=Image.open(OUT/"wood.webp").convert("RGBA").resize((960,65),Image.Resampling.LANCZOS)
bg.alpha_composite(wood,(60,282))
for i,(color,sprite) in enumerate(sprites.items()):
    tile=sprite.resize((158,158),Image.Resampling.LANCZOS)
    x=65+i*158; y=350
    shadow=Image.new("RGBA",bg.size);d=ImageDraw.Draw(shadow);d.ellipse((x+18,y+95,x+140,y+139),fill=(35,26,17,60));bg=Image.alpha_composite(bg,shadow.filter(ImageFilter.GaussianBlur(7)))
    bg.alpha_composite(tile,(x,y))
    bg.alpha_composite(tile.resize((95,95),Image.Resampling.LANCZOS),(95+i*158,95))
bg.convert("RGB").save(OUT/"preview.jpg",quality=94)
(OUT/"sources.json").write_text(json.dumps(manifest,indent=2)+"\n")
(OUT/"README.txt").write_text("Six photo-derived transparent candy sprites, PNG masters and small WebP runtime versions. Wood and plaster are CC0 photographs. Candy photos by Evan-Amos; texture authors and exact original SHA-256 hashes in sources.json. All six candy colors come from the source photograph; no recoloring or generative images. Preview adds only contact shadows and a uniform background exposure adjustment. No game code changed.\n")
print("PASS: 6 PNG sprites, 6 WebP sprites, 2 photographic textures and preview")
