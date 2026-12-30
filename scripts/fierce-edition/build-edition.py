"""Slice an approved Fierce Forms six-study master into local raster variants."""
import argparse, hashlib, json
from pathlib import Path
from PIL import Image, ImageOps

STUDIES=(
 ("astra","Seed at the Arc","A black arc narrows to a red seed on a pale ground."),
 ("vayu","Under Tow","Black and red ribbons sweep upward in a single current."),
 ("trivikrama","The Small Door","A tiny vermilion door stands below enormous dark stone steps."),
 ("sanjaya","Through the Aperture","A round dark opening reveals pale terraces against a red print."),
 ("manthan","Counterturn","Red and black curves turn against one another around an open center."),
 ("vishvakarma","Strike Field","Hammered copper marks collect in a tilted quadrilateral on black."),
)
SIZES=(256,512)
def build(source, dest):
 if dest.exists() and any(dest.iterdir()):
  raise ValueError("output folder must be empty")
 with Image.open(source) as f:
  if f.size!=(1536,1024) or f.n_frames!=1:
   raise ValueError("expected precisely one 1536×1024 master")
  master=ImageOps.exif_transpose(f).convert("RGB")
  if master.size!=(1536,1024):
   raise ValueError("unexpected source orientation")
 panels=[master.crop((i%3*512,i//3*512,(i%3+1)*512,(i//3+1)*512)) for i in range(6)]
 if len({hashlib.sha256(p.tobytes()).digest() for p in panels})!=6:
  raise ValueError("duplicate plate image")
 dest.mkdir(parents=True,exist_ok=True)
 works=[]
 for panel,(study,title,alt) in zip(panels,STUDIES,strict=True):
  variants=[]
  for width in SIZES:
   path=dest/f"{study}-{width}.webp"
   panel.resize((width,width),Image.Resampling.LANCZOS).save(path,"WEBP",quality=85,method=6,exact=True)
   data=path.read_bytes()
   with Image.open(path) as proof:
    if proof.size!=(width,width) or proof.format!="WEBP":
     raise ValueError("variant verification failed")
   variants.append(dict(width=width,file=path.name,sha256=hashlib.sha256(data).hexdigest(),bytes=len(data)))
  works.append(dict(study=study.upper(), title=title, alt=alt,variants=variants))
 manifest=dict(edition="Fierce Forms · Contemporary Studies",credit="Contemporary AI-generated artwork; not a museum object or historical reconstruction.",masterSha256=hashlib.sha256(source.read_bytes()).hexdigest(),works=works)
 (dest/"edition.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")

if __name__=="__main__":
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument("source",type=Path)
 parser.add_argument("dest",type=Path)
 args=parser.parse_args()
 build(args.source,args.dest)
