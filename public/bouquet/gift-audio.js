// Original, synthesized chime; no downloaded music or autoplay.
// Voice payload is explicitly bounded and limited to common audio containers.
export const VOICE_LIMIT=24000;
const types=['audio/webm','audio/mp4','audio/ogg','audio/wav'];
const magic=(bytes,mime)=>mime==='audio/webm'?bytes[0]===0x1a&&bytes[1]===0x45&&bytes[2]===0xdf&&bytes[3]===0xa3:mime==='audio/mp4'?String.fromCharCode(...bytes.slice(4,8))==='ftyp':mime==='audio/ogg'?String.fromCharCode(...bytes.slice(0,4))==='OggS':mime==='audio/wav'?String.fromCharCode(...bytes.slice(0,4))==='RIFF'&&String.fromCharCode(...bytes.slice(8,12))==='WAVE':false;
export function voiceBytes(voice){
 if(!voice||typeof voice!=='object'||Array.isArray(voice)||Object.keys(voice).some(k=>!['mime','data'].includes(k))||!types.includes(voice.mime)||typeof voice.data!=='string'||voice.data.length>Math.ceil(VOICE_LIMIT/3)*4||!/^[A-Za-z0-9+/]+={0,2}$/.test(voice.data)||voice.data.length%4!==0)throw Error('Invalid voice note');
 const bytes=Uint8Array.from(atob(voice.data),c=>c.charCodeAt(0));
 if(bytes.length<16||bytes.length>VOICE_LIMIT||!magic(bytes,voice.mime))throw Error('Invalid audio container');
 return bytes;
}
export async function voiceFromBlob(blob){
 const mime=blob.type.toLowerCase().split(';')[0].replace('audio/x-wav','audio/wav');
 if(blob.size>VOICE_LIMIT)throw Error('Voice note exceeds 24 KB. Use a shorter recording or smaller audio file.');
 const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(const b of bytes)binary+=String.fromCharCode(b);
 const voice={mime,data:btoa(binary)};voiceBytes(voice);return voice;
}
export function voiceUrl(voice){return URL.createObjectURL(new Blob([voiceBytes(voice)],{type:voice.mime}));}
export async function recordVoice(onStart,signal){
 if(!navigator.mediaDevices?.getUserMedia||!globalThis.MediaRecorder)throw Error('Microphone recording is unavailable in this browser.');
 const mimeType=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t));
 if(!mimeType)throw Error('No supported voice recorder format. Import a small audio file instead.');
 const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true},video:false});
 let recorder,timer,stop;
 try{
  if(signal?.aborted)throw Error('Recording canceled.');
  recorder=new MediaRecorder(stream,{mimeType,audioBitsPerSecond:12000});
  const result=new Promise((resolve,reject)=>{
   const chunks=[];let size=0,failed=false;
   recorder.ondataavailable=e=>{size+=e.data.size;if(size>VOICE_LIMIT){failed=true;stop();reject(Error('Recording exceeds 24 KB. Try a shorter clip.'));}else if(e.data.size)chunks.push(e.data);};
   recorder.onerror=e=>{failed=true;reject(e.error||Error('Recording failed'));};
   recorder.onstop=()=>{if(!failed){if(signal?.aborted)reject(Error('Recording canceled.'));else resolve(new Blob(chunks,{type:recorder.mimeType||mimeType}));}};
  });result.catch(()=>{});
  stop=()=>{if(recorder.state==='recording')recorder.stop();};
  signal?.addEventListener('abort',stop,{once:true});recorder.start(250);timer=setTimeout(stop,12000);onStart(stop);
  return await voiceFromBlob(await result);
 }finally{clearTimeout(timer);if(stop)signal?.removeEventListener('abort',stop);if(recorder?.state==='recording')recorder.stop();for(const track of stream.getTracks())track.stop();}
}
let context=null,endTimer=0;
export function stopChime(){clearTimeout(endTimer);const old=context;context=null;if(old&&old.state!=='closed')void old.close().catch(()=>{});}
export const musicThemes=Object.freeze({
 chime:{notes:[60,67,64,72,65,69,67,64,62,65,71,67,60,64,67,72],step:.39,tone:'sine'},
 garden:{notes:[67,71,74,79,76,74,71,69,72,76,79,84,79,76,72,67],step:.40,tone:'triangle'},
 lullaby:{notes:[60,64,67,64,62,65,69,65,59,62,67,62,60,64,67,60],step:.50,tone:'sine'},
 celebration:{notes:[60,64,67,72,67,64,65,69,72,77,72,69,67,71,74,72],step:.32,tone:'triangle'}
});
export async function playChime(onEnd=()=>{},theme='chime'){
 stopChime();const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)throw Error('Music is unavailable in this browser.');
 const ctx=new Audio();context=ctx;try{await ctx.resume();if(context!==ctx)return;const start=ctx.currentTime+.05;
 // Newly composed, quiet eight-note arpeggio; finite duration.
 const {notes,step,tone}=musicThemes[theme]||musicThemes.chime;
 notes.forEach((m,i)=>{const t=start+i*step,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=tone;osc.frequency.value=440*2**((m-69)/12);gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.045,t+.025);gain.gain.exponentialRampToValueAtTime(.0001,t+.67);osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+.68);});
 endTimer=setTimeout(()=>{if(context===ctx){stopChime();onEnd();}},Math.ceil(((notes.length-1)*step+.9)*1000));
 }catch(e){if(context===ctx)stopChime();throw e;}
}
