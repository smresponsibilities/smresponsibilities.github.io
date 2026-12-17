import { calculateFlight, PRESET, routePlot, STATES } from './engine.mjs';

const $ = id => document.getElementById(id);
const svgNS='http://www.w3.org/2000/svg';
const hues={left:'#88c2a5',right:'#edb86a',center:'#d1c8e0',twilight:'#a18fbb',night:'#7995ae'};
const form=$('flight-form'), results=$('results');
const formatUtc=(timestamp,withDate=false)=>{
  const iso=new Date(timestamp).toISOString();
  return (withDate?iso.slice(0,10)+' ':'')+iso.slice(11,16)+' UTC';
};
const timeSpan=minutes=>minutes>=60?Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'m':minutes+'m';
const distance=new Intl.NumberFormat('en-IN',{maximumFractionDigits:0});
function airport(select) {
  const option=select.selectedOptions[0];
  return {iata:option.value,lat:Number(option.dataset.lat),lon:Number(option.dataset.lon)};
}
function makeSvg(tag,attrs,body){
  const el=document.createElementNS(svgNS,tag);
  for(const [name,value] of Object.entries(attrs))el.setAttribute(name,value);
  if(body)el.textContent=body;
  return el;
}
function plot(flight){
  const points=routePlot(flight.samples);
  const point=i=>points[i].map(n=>n.toFixed(1)).join(',');
  $('route-traces').replaceChildren(...flight.segments.map(({start,end,state})=>makeSvg('polyline',{
    points:points.slice(start,end+1).map((_,i)=>point(start+i)).join(' '),
    fill:'none',stroke:hues[state],'stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round',
  })));
  const ends=[{xy:points[0],iata:flight.from.iata},{xy:points.at(-1),iata:flight.to.iata}];
  $('route-pins').replaceChildren(...ends.flatMap(({xy:[x,y],iata})=>[
    makeSvg('circle',{cx:x,cy:y,r:7,fill:'#edf2e9',stroke:'#243031','stroke-width':2}),
    makeSvg('text',{x,y:y+(y>217?-17:26),fill:'#edf2e9','font-size':20,'font-weight':750,'text-anchor':'middle'},iata),
  ]));
  $('map-desc').textContent='Schematic great-circle path from '+flight.from.iata+' to '+flight.to.iata+'. Segment colors match the timeline below; no live position is shown.';
  $('route-caption').textContent=distance.format(flight.distanceKm)+' km estimated · schematic route · not a map for navigation';
}
function render(flight) {
  $('input-error').textContent='';
  $('route-name').textContent=flight.from.iata+' → '+flight.to.iata;
  const side=flight.recommendation;
  $('recommendation').textContent=side==='either'?'Either side':side[0].toUpperCase()+side.slice(1)+' side for '+flight.preference;
  const {left,right,center}=flight.counts;
  $('recommendation-note').textContent=flight.daylight===0
    ? 'No above-horizon sun is modeled for this flight.'
    : side==='either'
      ? 'This itinerary does not have a clear left–right advantage.'
      : 'Direct sun estimate: '+timeSpan(left)+' to the left, '+timeSpan(right)+' to the right'+(center?', '+timeSpan(center)+' without a clear side':'')+'.';
  $('departure-time').textContent=formatUtc(flight.departure,true);
  $('arrival-time').textContent=formatUtc(flight.arrival,true);
  $('timeline').replaceChildren(...flight.segments.map(({state,start,end})=>{
    const chip=document.createElement('span');
    chip.dataset.light=state;
    chip.style.flexGrow=String(end-start);
    return chip;
  }));
  for(const [state,minutes] of Object.entries(flight.counts))$(state+'-time').textContent=timeSpan(minutes);
  const yearsMatch=new Date(flight.departure).toISOString().slice(0,10)===new Date(flight.arrival).toISOString().slice(0,10);
  $('events').replaceChildren(...(flight.events.length?flight.events.map(({type,time,side})=>type+' around '+formatUtc(Math.round(time/60000)*60000,!yearsMatch)+(side==='left'||side==='right'?' · '+STATES[side].toLowerCase():'')):['No sunrise or sunset in this modeled interval.']).map(text=>{
    const li=document.createElement('li');li.textContent=text;return li;
  }));
  plot(flight);
  results.hidden=false;
}
function calculate(){
  try{
    const preference=new FormData(form).get('preference');
    render(calculateFlight({from:airport($('from')),to:airport($('to')),utc:$('departure').value,minutes:$('minutes').valueAsNumber,preference}));
  }catch(error){
    results.hidden=true;
    if(error instanceof RangeError){$('input-error').textContent=error.message;return;}
    throw error;
  }
}
form.addEventListener('submit',event=>{event.preventDefault();calculate();});
$('load-preset').addEventListener('click',()=>{
  $('from').value=PRESET.from;
  $('to').value=PRESET.to;
  $('departure').value=PRESET.utc;
  $('minutes').value=String(PRESET.minutes);
  form.elements.preference.value=PRESET.preference;
  calculate();
});
$('flight-fields').disabled=false;
calculate();
