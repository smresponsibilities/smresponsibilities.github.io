import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";
const html=fs.readFileSync("public/insights/index.html","utf8");
const script=html.split("<script>")[1]?.split("</script>")[0];
function api(){
 const ids=new Map();
 const element=id=>{if(!ids.has(id))ids.set(id,{value:id==="traffic-period"?"14":"",innerHTML:"",textContent:"",checked:false,disabled:false,hidden:false,addEventListener(){},setAttribute(){},querySelectorAll(){return[]},scrollIntoView(){}});return ids.get(id)};
 const document={getElementById:element,querySelectorAll(){return[]},createElement(){return element("created")},body:{append(){}}};
 const ctx={document,__INSIGHTS_NO_AUTOBOOT__:true,fetch:async()=>({ok:false}),URL,Blob,setTimeout,console};ctx.globalThis=ctx;
 vm.createContext(ctx);vm.runInContext(script,ctx);return {api:ctx.__INSIGHTS_API__,element};
}
test("dashboard production script parses and exposes functions",()=>{assert.ok(script);assert.ok(api().api)});
test("partial coverage is retained and unavailable is distinct from zero",()=>{
 const {api:a}=api();const series=a.buildDailySeries([
 ["a",{views:{daily:[{timestamp:"2026-12-23T00:00:00Z",count:5}]}}],
 ["b",{views:{daily:[{timestamp:"2026-12-24T00:00:00Z",count:0}]}}]
 ],"views","14","2026-12-24T12:00:00Z");
 assert.equal(series.find(x=>x.date==="2026-12-23").value,5);
 assert.equal(series.find(x=>x.date==="2026-12-23").partial,true);
 assert.equal(series.find(x=>x.date==="2026-12-24").value,0);
 assert.equal(series.find(x=>x.date==="2026-12-22").value,null);
});
test("download counts exclude verification files",()=>{
 const {api:a}=api();assert.equal(a.distributableDownloads({releases:{download_count:454,binary_downloads:325}}),325);
 assert.equal(a.distributableDownloads({releases:{download_count:454}}),null);
});
test("maintenance classification exact path segment",()=>{
 const {api:a}=api();assert.equal(a.isMaintenancePath("/smresponsibilities/repo/actions/runs/2"),true);
 assert.equal(a.isMaintenancePath("/smresponsibilities/repo/blob/main/actions/file.yml"),false);
 assert.equal(a.isMaintenancePath("/smresponsibilities/repo/%61ctions?tab=1"),true);
});
