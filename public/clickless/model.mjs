export function createModel(width,height){
 const cols="asdfghjkl;", rows="qwertyuiopasdfghjkl;zxcvbnm,./", bounds={x:0,y:0,w:Math.max(10,Math.floor(width)),h:Math.max(30,Math.floor(height))};
 const sub=(r,i,j,n,m)=>{let w=Math.floor(r.w/m),h=Math.floor(r.h/n);return{x:r.x+j*w,y:r.y+i*h,w:j===m-1?r.w-j*w:w,h:i===n-1?r.h-i*h:h}};
 const center=r=>({x:r.x+Math.floor(r.w/2),y:r.y+Math.floor(r.h/2)});
 let mode="idle",prefix=-1,parent=null,held=null,pos=center(bounds),speed=8;
 const reset=()=>{mode="idle";prefix=-1;parent=null;held=null};
 const start=()=>{reset();mode="outer"};
 const dimensions=()=>[Math.max(1,Math.min(3,Math.floor(parent.h/18))),Math.max(1,Math.min(10,Math.floor(parent.w/16)))];
 const click=(button="left",stay=false)=>{let a={type:"click",button,...pos};if(!stay)reset();return a};
 const changed=()=>({type:"change"});
 const move=(k,s)=>{let d={h:[-1,0],j:[0,1],k:[0,-1],l:[1,0],arrowleft:[-1,0],arrowdown:[0,1],arrowup:[0,-1],arrowright:[1,0]}[k];if(!d)return false;pos.x=Math.max(0,Math.min(bounds.w-1,pos.x+d[0]*s));pos.y=Math.max(0,Math.min(bounds.h-1,pos.y+d[1]*s));return true};
 const down=(k,repeat=false)=>{
  if(k==="escape"){reset();return {type:"cancel"}}
  if(mode==="idle"){if(k===" "||k==="capslock"){start();return changed()}return null}
  if(mode==="free"){if(k===" "){start();return changed()}if(move(k,speed))return changed();if(k==="f"||k==="d")return repeat?null:click(k==="f"?"left":"right",true);if(k==="w"||k==="s")return{type:"scroll",delta:k==="w"?-60:60};if(k==="u"||k==="o"){speed=Math.max(1,Math.min(32,speed+(k==="u"?-2:2)));return changed()}return null}
  if(mode==="nudge"&&k!==held&&move(k,1))return changed();
  if(repeat)return null;
  if(k==="backspace"){if(mode==="nudge"){mode="inner";held=null;pos=center(parent)}else if(mode==="inner"){mode="outer";parent=null;prefix=-1}else prefix=-1;return changed()}
  if(mode==="outer"){if(prefix<0){let c=cols.indexOf(k);if(c<0)return null;prefix=c;return changed()}let r=rows.indexOf(k);if(r<0)return null;parent=sub(bounds,r,prefix,30,10);pos=center(parent);mode="inner";return changed()}
  if(k===" "&&(mode==="inner"||mode==="nudge"))return click();
  if(mode==="inner"){let i=rows.indexOf(k),[n,m]=dimensions();if(i>=0&&i<n*m){pos=center(sub(parent,Math.floor(i/m),i%m,n,m));held=k;mode="nudge";return changed()}}
  return null;
 };
 const up=k=>mode==="nudge"&&held===k?click():null;
 const cells=()=>{let a=[];if(mode==="outer"){for(let c=0;c<10;c++){if(prefix>=0&&prefix!==c)continue;for(let r=0;r<30;r++)a.push({...sub(bounds,r,c,30,10),label:cols[c]+rows[r],keys:[cols[c],rows[r]]})}}else if(mode==="inner"||mode==="nudge"){let[n,m]=dimensions();for(let i=0;i<n*m;i++)a.push({...sub(parent,Math.floor(i/m),i%m,n,m),label:rows[i],keys:[rows[i]]})}return a};
 return{start,reset,down,up,cells,free(){reset();mode="free"},get mode(){return mode},get prefix(){return prefix},get parent(){return parent},get point(){return {...pos}},get speed(){return speed}};
}
