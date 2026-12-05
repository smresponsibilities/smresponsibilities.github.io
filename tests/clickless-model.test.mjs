import test from 'node:test';
import assert from 'node:assert/strict';
import {createModel} from '../public/clickless/model.mjs';
function verifyModel(createModel,assert){
 let m=createModel(1920,1080);m.start();assert(m.cells().length===300,"dense");m.down("a");assert(m.cells().length===30,"prefix");m.down("q");assert(m.mode==="inner"&&m.point.x===96&&m.point.y===18,"center");assert(m.cells().length===20,"native nested clamp");assert(m.down(" ").type==="click"&&m.mode==="idle","center click");m.start();m.down(";");m.down("/");m.down("q");let p=m.point;m.down("arrowleft");assert(m.point.x===p.x-1,"nudge");assert(m.up("q").type==="click","release");m.start();m.down("s");m.down("backspace");assert(m.cells().length===300,"back");m.down("escape");assert(m.mode==="idle","escape");m.free();p=m.point;m.down("h");assert(m.point.x===p.x-8,"free");assert(m.down("f").type==="click"&&m.mode==="free","free click");let n=createModel(360,480);n.start();n.down("a");n.down("q");assert(n.cells().length===2,"mobile nested");assert(n.down("/")==null,"invalid nested");n=createModel(1003,503);n.start();let c=n.cells().find(c=>c.label===";/");assert(c.x+c.w===1003&&c.y+c.h===503,"remainder");
}
test('native grid geometry and state transitions',()=>verifyModel(createModel,(v,msg)=>assert.ok(v,msg)));
