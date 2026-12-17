/*
 * Flight Sun Tracker, browser calculator. MIT © 2026 Shivam Mahajan.
 * Spherical route and subsolar calculations adapted from the pinned original:
 * https://github.com/smresponsibilities/flight-sun-tracker/tree/5e8543cb28f6fdbf45eb52b801a9b1ccf9a370cf
 * See LICENSE and SOURCES.md in this directory.
 */
const RAD = Math.PI / 180;
const DEG = 1 / RAD;
const RADIUS_KM = 6371;
const MINUTE = 60000;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const wrap = angle => (angle % 360 + 360) % 360;
const dot = (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const normalize = v => { const norm = Math.hypot(...v); return v.map(n => n / norm); };
const vector = (lat,lon) => {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat)>90 || Math.abs(lon)>180) {
    throw new RangeError('Invalid airport coordinates.');
  }
  const phi=lat*RAD, lambda=lon*RAD;
  return [Math.cos(phi)*Math.cos(lambda), Math.cos(phi)*Math.sin(lambda), Math.sin(phi)];
};
const basis = (lat,lon) => {
  const a=lat*RAD,b=lon*RAD;
  return {east:[-Math.sin(b),Math.cos(b),0], north:[-Math.sin(a)*Math.cos(b),-Math.sin(a)*Math.sin(b),Math.cos(a)]};
};

export const PRESET = Object.freeze({ from:'JFK', to:'LHR', utc:'2024-03-15T08:00', minutes:420, preference:'shade' });

export function parseUtc(value) {
  if (typeof value!=='string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    throw new RangeError('Enter a departure date and time in UTC.');
  }
  const year=Number(value.slice(0,4));
  if(year<1900 || year>2100) throw new RangeError('Choose a year from 1900 to 2100.');
  const timestamp=Date.parse(value+':00Z');
  if(!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0,16)!==value){
    throw new RangeError('Check the departure date and time.');
  }
  return timestamp;
}

export function greatCircle(from,to) {
  const a=vector(from.lat,from.lon), b=vector(to.lat,to.lon);
  const raw=cross(a,b), sine=Math.hypot(...raw);
  const angle=Math.atan2(sine,clamp(dot(a,b),-1,1));
  if(angle<1e-7) throw new RangeError('Choose two different airports.');
  if(Math.PI-angle<1e-5) throw new RangeError('These points are nearly antipodal; a single shortest route cannot be inferred.');
  const normal=normalize(raw), forward=cross(normal,a);
  function point(fraction){
    if(!Number.isFinite(fraction)||fraction<0||fraction>1)throw new RangeError('Route fraction must be between 0 and 1.');
    const t=fraction*angle;
    const unit=a.map((x,i)=>x*Math.cos(t)+forward[i]*Math.sin(t));
    const lat=Math.atan2(unit[2],Math.hypot(unit[0],unit[1]))*DEG;
    const lon=Math.atan2(unit[1],unit[0])*DEG;
    const {east,north}=basis(lat,lon);
    const tangent=cross(normal,unit);
    const heading=wrap(Math.atan2(dot(tangent,east),dot(tangent,north))*DEG);
    return {lat,lon,heading};
  }
  return {distanceKm:angle*RADIUS_KM,point};
}

export function subsolarPoint(timestamp) {
  if(!Number.isFinite(timestamp)) throw new RangeError('Invalid UTC timestamp.');
  // Same low-order ephemeris as original solarTerminator.ts (days since J2000).
  const d=timestamp/86400000+2440587.5-2451545.0;
  const g=wrap(357.529+0.98560028*d)*RAD, q=wrap(280.459+0.98564736*d)*RAD;
  const longitude=q+(1.915*Math.sin(g)+0.02*Math.sin(2*g))*RAD;
  const obliquity=(23.439-0.00000036*d)*RAD;
  const declination=Math.asin(clamp(Math.sin(obliquity)*Math.sin(longitude),-1,1));
  const ascension=Math.atan2(Math.cos(obliquity)*Math.sin(longitude),Math.cos(longitude))*DEG;
  const siderealAngle=wrap(280.46061837+360.98564736629*d);
  return {lat:declination*DEG,lon:wrap(ascension-siderealAngle+180)-180};
}

export function solarPosition(lat,lon,timestamp) {
  const sub=subsolarPoint(timestamp), sun=vector(sub.lat,sub.lon), up=vector(lat,lon);
  const {east,north}=basis(lat,lon);
  return {
    azimuth:wrap(Math.atan2(dot(sun,east),dot(sun,north))*DEG),
    elevation:Math.asin(clamp(dot(sun,up),-1,1))*DEG,
  };
}

export function classifySun({azimuth,elevation},heading) {
  if(elevation < -6) return 'night';
  if(elevation <= 0) return 'twilight';
  const lateral=Math.sin((azimuth-heading)*RAD);
  if(Math.abs(lateral)<=Math.sin(2*RAD)||elevation>=88) return 'center';
  return lateral>0?'right':'left';
}
export const STATES = Object.freeze({
  left:'Sun to the left', right:'Sun to the right', center:'Sun near the nose, tail or overhead',
  twilight:'Civil twilight', night:'Night beyond civil twilight',
});

export function calculateFlight({from,to,utc,minutes,preference='shade'}) {
  if(!Number.isInteger(minutes)||minutes<15||minutes>1440) throw new RangeError('Enter a flight duration of 15–1,440 minutes.');
  if(!['sun','shade'].includes(preference)) throw new RangeError('Choose sun or shade.');
  const departure=parseUtc(utc), interval=minutes*MINUTE, route=greatCircle(from,to);
  const counts={left:0,right:0,center:0,twilight:0,night:0};
  function at(fraction){
    const point=route.point(fraction), time=departure+interval*fraction;
    const sun=solarPosition(point.lat,point.lon,time);
    return {...point,...sun,time,fraction,state:classifySun(sun,point.heading)};
  }
  // At most one minute per sample. Midpoints integrate duration, not sighting count.
  const samples=Array.from({length:minutes+1},(_,i)=>at(i/minutes));
  const segments=[];
  for(let i=0;i<minutes;i++){
    const {state}=at((i+0.5)/minutes);
    counts[state]++;
    if(segments.at(-1)?.state===state) segments.at(-1).end=i+1;
    else segments.push({state,start:i,end:i+1});
  }
  // Refine horizon crossings to the second by evaluating the analytic orbit and Sun.
  const events=[];
  for(let i=1;i<samples.length;i++){
    const before=samples[i-1],after=samples[i];
    if((before.elevation>0)===(after.elevation>0)) continue;
    let lo=before.fraction,hi=after.fraction;
    while((hi-lo)*interval>1000){
      const mid=(lo+hi)/2;
      if((at(mid).elevation>0)===(before.elevation>0))lo=mid;
      else hi=mid;
    }
    const point=at((lo+hi)/2);
    events.push({...point,type:after.elevation>0?'Sunrise':'Sunset',side:after.elevation>0?after.state:before.state});
  }
  const difference=counts.right-counts.left;
  const sunSide= Math.abs(difference)<Math.max(5,Math.ceil(minutes*0.02)) ? 'either' : difference>0?'right':'left';
  const recommendation=preference==='sun'||sunSide==='either'?sunSide:sunSide==='right'?'left':'right';
  return {from,to,departure,arrival:departure+interval,distanceKm:route.distanceKm,counts,segments,samples,events,recommendation,preference,
    daylight:counts.left+counts.right+counts.center};
}

export function routePlot(samples,width=720,height=280) {
  // Follow the unwrapped route longitude so NRT–LAX doesn't draw a spurious map-spanning line.
  let last=samples[0].lon;
  const raw=samples.map(({lat,lon})=>{
    let x=lon;
    while(x-last>180)x-=360;
    while(x-last< -180)x+=360;
    last=x;
    return [x,lat];
  });
  const xs=raw.map(([x])=>x),ys=raw.map(([,y])=>y);
  const lo=Math.min(...xs),hi=Math.max(...xs),south=Math.min(...ys),north=Math.max(...ys);
  const span=Math.max(0.1,hi-lo),heightSpan=Math.max(0.1,north-south);
  const scale=Math.min((width-108)/span,(height-75)/heightSpan);
  return raw.map(([x,y])=>[width/2+(x-(lo+hi)/2)*scale,height/2-(y-(south+north)/2)*scale]);
}
