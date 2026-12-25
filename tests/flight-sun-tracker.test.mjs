import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { calculateFlight, classifySun, greatCircle, parseUtc, PRESET, routePlot, solarPosition, subsolarPoint } from '../public/flight-sun-tracker/engine.mjs';

const airports=JSON.parse(readFileSync(new URL('../src/data/flight-sun-airports.json',import.meta.url)));
const airport=iata=>airports.find(a=>a.iata===iata);
const run=(opts={})=>calculateFlight({...PRESET,...opts,from:airport(opts.from ?? PRESET.from),to:airport(opts.to ?? PRESET.to)});

test('original JFK–LHR distance, north Atlantic midpoint and bearing fixtures',()=>{
 const route=greatCircle(airport('JFK'),airport('LHR'));
 assert.ok(route.distanceKm>5500&&route.distanceKm<5600);
 assert.ok(route.point(0).heading>45&&route.point(0).heading<60);
 assert.ok(route.point(.5).lat>50&&route.point(.5).lon< -20&&route.point(.5).lon> -50);
 assert.ok(Math.abs(route.point(1).lon-airport('LHR').lon)<1e-8);
});
test('original solstice fixture and solar azimuth convention',()=>{
 const noon=Date.parse('2024-06-21T12:00:00Z');
 const {lat,lon}=subsolarPoint(noon);
 assert.ok(Math.abs(lat-23.44)<.5&&Math.abs(lon)<5);
 const uk=solarPosition(51.47,0,noon);
 assert.ok(uk.azimuth>170&&uk.azimuth<190,'sun is approximately due south at Greenwich summer noon');
 assert.ok(uk.elevation>61&&uk.elevation<64);
 const morning=solarPosition(0,0,Date.parse('2024-03-20T08:00:00Z'));
 assert.ok(morning.azimuth>80&&morning.azimuth<100);
});
test('UTC is absolute, validates round-trips, and never normalizes an invalid date',()=>{
 assert.equal(parseUtc('2024-02-29T08:00'),Date.UTC(2024,1,29,8));
 for(const bad of ['', '2025-02-29T08:00','2024-10-03T24:02','2024-12-01T08:00-04:00','2024-2-01T08:00','2200-10-01T08:00'])assert.throws(()=>parseUtc(bad),RangeError);
});
test('worked example derives shade, twilight, sunrise and daylight minutes',()=>{
 const f=run();
 assert.equal(f.recommendation,'left');
 assert.equal(run({preference:'sun'}).recommendation,'right');
 assert.equal(f.daylight,297);
 assert.deepEqual(f.counts,{left:0,right:297,center:0,twilight:22,night:101});
 assert.equal(f.samples.length,421);
 assert.equal(new Date(f.arrival).toISOString(),'2024-03-15T15:00:00.000Z');
 assert.equal(f.events.length,1);
 assert.equal(f.events[0].type,'Sunrise');
 assert.ok(Math.abs(f.events[0].time-Date.parse('2024-03-15T10:03:00Z'))<10000);
 assert.ok(Math.abs(f.events[0].elevation)<.015);
 assert.equal(f.events[0].side,'right');
 assert.equal(f.segments.reduce((sum,s)=>sum+s.end-s.start,0),420);
});
test('published case study changes just the UTC departure and reverses the shade recommendation',()=>{
 const morning=run({utc:'2024-06-21T08:00'}), evening=run({utc:'2024-06-21T17:00'});
 assert.deepEqual([morning.counts.left,morning.counts.right,morning.recommendation],[0,360,'left']);
 assert.deepEqual([evening.counts.left,evening.counts.right,evening.recommendation],[215,73,'right']);
});
test('night-only segments and a noon crossing do not invent a favored side',()=>{
 const f=run({from:'JFK',to:'BOS',utc:'2024-12-22T04:00',minutes:45});
 assert.equal(f.daylight,0);
 assert.equal(f.recommendation,'either');
 assert.equal(f.events.length,0);
 assert.equal(classifySun({azimuth:12,elevation:10},12),'center');
 assert.equal(classifySun({azimuth:15,elevation:89},130),'center');
 assert.equal(classifySun({azimuth:180,elevation:15},90),'right');
 assert.equal(classifySun({azimuth:180,elevation:15},270),'left');
 assert.equal(classifySun({azimuth:0,elevation:-5},10),'twilight');
});
test('transpacific fixture uses a short dateline crossing and arrival date in UTC',()=>{
 const f=run({from:'LAX',to:'NRT',utc:'2024-03-15T18:00',minutes:650});
 assert.equal(f.samples.length,651);
 assert.ok(f.samples[325].lat>45);
 assert.notEqual(f.samples[0].heading,f.samples.at(-1).heading);
 assert.equal(new Date(f.arrival).toISOString(),'2024-03-16T04:50:00.000Z');
 const xy=routePlot(f.samples);
 assert.ok(xy.every(([x,y])=>x>=0&&x<=720&&y>=0&&y<=280));
 assert.ok(xy.slice(1).every(([x],i)=>Math.abs(x-xy[i][0])<10));
});
test('invalid or undefined routes fail clearly',()=>{
 assert.throws(()=>run({to:'JFK'}),/different airports/);
 assert.throws(()=>greatCircle({lat:0,lon:0},{lat:0,lon:180}),/antipodal/);
 assert.throws(()=>greatCircle({lat:95,lon:0},{lat:0,lon:2}),/coordinates/);
 for(const minutes of [0,14,1441,60.5,NaN])assert.throws(()=>run({minutes}),/duration/);
 assert.throws(()=>run({preference:'undefined'}),/sun or shade/);
});
test('the curated snapshot is alphabetical and contains unique valid airport coordinates',()=>{
 assert.equal(airports.length,99);
 assert.equal(new Set(airports.map(a=>a.iata)).size,99);
 assert.deepEqual(airports.map(a=>a.iata),airports.map(a=>a.iata).toSorted());
 assert.ok(airports.every(a=>/^[A-Z]{3}$/.test(a.iata)&&Math.abs(a.lat)<=90&&Math.abs(a.lon)<=180));
});
