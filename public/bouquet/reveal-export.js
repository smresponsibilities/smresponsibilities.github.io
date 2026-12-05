import {OPEN_SECONDS,packagingSvg} from './reveal-art.js?v=3';
export const REVEAL_SECONDS=7;
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function revealPhase(phase){const t=Math.max(0,Math.min(1,Number.isFinite(phase)?phase:0))*REVEAL_SECONDS;return {t,intro:1-smooth((t-2.45)/.45),scene:smooth((t-2.45)/.45),letter:smooth((t-4.55)/.65)};}
function lines(ctx,value,maxWidth,maxLines){const result=[];let line='';for(const word of String(value||'').split(/\s+/)){if(!word)continue;const next=line?line+' '+word:word;if(ctx.measureText(next).width>maxWidth&&line){result.push(line);line=word;if(result.length===maxLines)break;}else line=next;}if(result.length<maxLines&&line)result.push(line);if(result.join(' ').length<String(value||'').trim().length&&result.length)result[result.length-1]=result.at(-1).replace(/[\s.,;:]+$/,'')+'…';return result;}
function centered(ctx,value,x,y,w,maxLines,step){const rows=lines(ctx,value,w,maxLines);rows.forEach((row,i)=>ctx.fillText(row,x,y+(i-(rows.length-1)/2)*step,w));}

export async function paintReveal(ctx,canvas,phase,meta,imageFrom){
 const {t,intro,letter}=revealPhase(phase),w=canvas.width,h=canvas.height,s=w/480,cx=w/2;
 ctx.save();try{
 ctx.textAlign='center';ctx.textBaseline='middle';
 if(intro>0){
  ctx.globalAlpha=intro;const g=ctx.createRadialGradient(cx,h*.35,0,cx,h*.44,Math.max(w,h)*.72);g.addColorStop(0,'#586351');g.addColorStop(.7,'#293d34');g.addColorStop(1,'#162821');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  const pw=Math.min(w*.94,h*.83),ph=pw*280/360;
  const svg=packagingSvg(meta.style,Math.min(t,OPEN_SECONDS));
  const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));
  try{ctx.drawImage(await imageFrom(url),cx-pw/2,h*.44-ph/2,pw,ph);}finally{URL.revokeObjectURL(url);}
  ctx.fillStyle='#f7e9c9';ctx.font=(24*s)+'px Georgia,serif';centered(ctx,meta.recipient?meta.title+meta.recipient:meta.fallback,cx,h*.81,w*.83,2,29*s);
 }
 // Separate letter chapter rather than putting a dark card over the vase.
 if(letter>0){
  ctx.globalAlpha=letter;const paper=ctx.createLinearGradient(0,0,w,h);paper.addColorStop(0,'#fff3d9');paper.addColorStop(1,'#e3cfa8');ctx.fillStyle=paper;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#aa8d61';ctx.lineWidth=.75*s;ctx.strokeRect(18*s,18*s,w-36*s,h-36*s);ctx.strokeStyle='#c8b18a';ctx.strokeRect(22*s,22*s,w-44*s,h-44*s);
  const mark=(x,y,flip)=>{ctx.save();ctx.translate(x,y);ctx.scale(flip*s,s);ctx.strokeStyle='#7c845d';ctx.lineWidth=1*s/s;ctx.beginPath();ctx.moveTo(0,22);ctx.quadraticCurveTo(12,3,34,0);ctx.moveTo(10,9);ctx.quadraticCurveTo(2,-4,17,2);ctx.moveTo(19,4);ctx.quadraticCurveTo(26,-10,33,-3);ctx.stroke();ctx.restore();};mark(29*s,30*s,1);mark(w-29*s,30*s,-1);
  ctx.fillStyle='#354b3c';ctx.font=(15*s)+'px Georgia,serif';centered(ctx,meta.recipient?meta.title+meta.recipient:meta.fallback,cx,h*.17,w*.78,2,19*s);
  ctx.font=(24*s)+'px Georgia,serif';centered(ctx,meta.message||meta.letter||meta.fallback,cx,meta.photos?.length?h*.34:h*.45,w*.76,3,29*s);
  if(meta.photos?.length){const gap=8*s,count=meta.photos.length,tile=Math.min(w*.25,(w*.86-gap*(count-1))/count,h*.17),start=cx-(tile*count+gap*(count-1))/2,top=h*.51;for(const [i,img] of meta.photos.entries()){const x=start+i*(tile+gap),ratio=Math.min(tile/img.naturalWidth,tile/img.naturalHeight),iw=img.naturalWidth*ratio,ih=img.naturalHeight*ratio;ctx.fillStyle='#c2aa83';ctx.fillRect(x-4*s,top-3*s,tile+8*s,tile+8*s);ctx.fillStyle='#fff9e9';ctx.fillRect(x-3*s,top-3*s,tile+6*s,tile+6*s);ctx.drawImage(img,x+(tile-iw)/2,top+(tile-ih)/2,iw,ih);}}
  ctx.fillStyle='#4a5945';ctx.font='italic '+(15*s)+'px Georgia,serif';centered(ctx,meta.sender?meta.from+meta.sender:'',cx,h*.82,w*.76,2,19*s);
 }
 }finally{ctx.restore();}
}
