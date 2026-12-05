// Minimal silent constant-rate AVC/MP4 writer for WebCodecs output. No B-frames.
const bytes=(...v)=>Uint8Array.from(v), zero=n=>new Uint8Array(n);
const ascii=s=>bytes(...Array.from(s,c=>c.charCodeAt(0)));
const u16=n=>bytes(n>>>8,n),u32=n=>bytes(n>>>24,n>>>16,n>>>8,n);
function concat(...parts){const out=new Uint8Array(parts.reduce((s,p)=>s+p.length,0));let offset=0;for(const p of parts){out.set(p,offset);offset+=p.length;}return out;}
const box=(name,...parts)=>{const payload=concat(...parts);return concat(u32(payload.length+8),ascii(name),payload);};
const full=(name,flags,...parts)=>box(name,u32(flags),...parts);
const matrix=concat(u32(0x10000),u32(0),u32(0),u32(0),u32(0x10000),u32(0),u32(0),u32(0),u32(0x40000000));
export const frameTimestamp=(i,fps=24)=>Math.round(i*1000000/fps);
export function muxAvcMp4({width,height,fps=24,samples,description}){
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<2||height<2||width>4096||height>4096||!Number.isInteger(fps)||fps<1||fps>60||!Array.isArray(samples)||samples.length<1||samples.length>2000||!(description instanceof Uint8Array)||description.length<7||description[0]!==1)throw Error('Invalid AVC stream');
 if(!samples[0].key||samples.some((s,i)=>!(s.data instanceof Uint8Array)||!s.data.length||s.timestamp!==frameTimestamp(i,fps)))throw Error('Incomplete or reordered AVC stream');
 const total=samples.reduce((n,s)=>n+s.data.length,0);if(total>128*1024*1024)throw Error('Encoded video exceeds 128 MB');
 const timescale=fps*1000,delta=1000,duration=samples.length*delta;
 const ftyp=box('ftyp',ascii('isom'),u32(512),ascii('isomiso2avc1mp41'));
 const mvhd=full('mvhd',0,u32(0),u32(0),u32(timescale),u32(duration),u32(0x10000),u16(0x100),zero(10),matrix,zero(24),u32(2));
 const tkhd=full('tkhd',7,u32(0),u32(0),u32(1),u32(0),u32(duration),zero(8),u16(0),u16(0),u16(0),u16(0),matrix,u32(width*65536),u32(height*65536));
 const mdhd=full('mdhd',0,u32(0),u32(0),u32(timescale),u32(duration),u16(0x55c4),u16(0));
 const hdlr=full('hdlr',0,u32(0),ascii('vide'),zero(12),ascii('Bouquet Studio\0'));
 const vmhd=full('vmhd',1,zero(8)),dinf=box('dinf',full('dref',0,u32(1),full('url ',1)));
 const avc1=box('avc1',zero(6),u16(1),zero(16),u16(width),u16(height),u32(0x00480000),u32(0x00480000),u32(0),u16(1),zero(32),u16(24),u16(0xffff),box('avcC',description));
 const stsd=full('stsd',0,u32(1),avc1),stts=full('stts',0,u32(1),u32(samples.length),u32(delta));
 const stsc=full('stsc',0,u32(1),u32(1),u32(samples.length),u32(1));
 const stsz=full('stsz',0,u32(0),u32(samples.length),...samples.map(s=>u32(s.data.length)));
 const keys=samples.flatMap((s,i)=>s.key?[u32(i+1)]:[]),stss=full('stss',0,u32(keys.length),...keys);
 function movie(offset){const stco=full('stco',0,u32(1),u32(offset));const stbl=box('stbl',stsd,stts,stsc,stsz,stco,stss);return box('moov',mvhd,box('trak',tkhd,box('mdia',mdhd,hdlr,box('minf',vmhd,dinf,stbl))));}
 const moov=movie(ftyp.length+movie(0).length+8);
 return new Blob([ftyp,moov,u32(total+8),ascii('mdat'),...samples.map(s=>s.data)],{type:'video/mp4'});
}
