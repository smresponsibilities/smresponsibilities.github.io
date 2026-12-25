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

test("history download taxonomy keeps legacy totals unavailable",()=>{
 const {api:a}=api();
 assert.equal(a.historyDist({downloads:454}),null);
 assert.equal(a.historyDist({downloads:454,binary_downloads:325}),325);
 assert.equal(a.historyArchive({downloads:454}),null);
 assert.equal(a.historyTotal({downloads:454}),454);
 assert.equal(a.totalAssetDownloads({releases:{download_count:454}}),454);
});
test("dashboard source includes CSV taxonomy columns and details",()=>{
 assert.match(html,/distributable_release_downloads/);
 assert.match(html,/platform_archive_downloads/);
 assert.match(html,/total_release_asset_downloads/);
 assert.match(html,/metric\('Distributable release downloads \(lifetime\)'/);
 assert.match(html,/metric\('Platform archive downloads \(lifetime\)'/);
 assert.match(html,/sort==="downloads"\?\(distributableDownloads/);
 assert.doesNotMatch(html,/bars\('chart-stars-history'[^\n]*'view'\)/);
});
test("renderCharts shows partial day bars and exact coverage tooltip",()=>{
 const {api:a,element}=api();
 a.state.traffic={generated_at:"2026-12-24T12:00:00Z",repositories:{
   first:{views:{daily:[{timestamp:"2026-12-23T00:00:00Z",count:5}]},clones:{daily:[]}},
   second:{views:{daily:[{timestamp:"2026-12-24T00:00:00Z",count:0}]},clones:{daily:[]}}
 }};
 a.renderCharts();
 const svg=element("chart-views").innerHTML;
 assert.match(svg,/class="bar partial"/);
 assert.match(svg,/1\/2 repos reported/);
 assert.match(svg,/unavailable/);
});

test("snapshot series preserves partial days and legacy download null",()=>{
 const {api:a}=api();
 const entries=[
  ["first",{metadata_history:[{date:"2026-12-22",stars:4}],release_download_history:[{date:"2026-12-22",downloads:900},{date:"2026-12-24",distributable_downloads:703}]}],
  ["second",{metadata_history:[{date:"2026-12-23",stars:2}],release_download_history:[{date:"2026-12-23",distributable_downloads:282}]}]
 ];
 const stars=a.buildHistorySeries(entries,"metadata_history",x=>x.stars,"14","2026-12-24T12:00:00Z");
 assert.equal(stars.find(x=>x.date==="2026-12-22").partial,true);
 assert.equal(stars.find(x=>x.date==="2026-12-22").reported,1);
 assert.equal(stars.find(x=>x.date==="2026-12-21").value,null);
 const releases=a.buildHistorySeries(entries,"release_download_history",a.historyDist,"14","2026-12-24T12:00:00Z");
 assert.equal(releases.find(x=>x.date==="2026-12-22").value,null);
 assert.equal(releases.find(x=>x.date==="2026-12-23").value,282);
 assert.equal(releases.find(x=>x.date==="2026-12-23").partial,true);
 assert.equal(releases.find(x=>x.date==="2026-12-24").value,703);
});
test("history charts render coverage and amber partial class",()=>{
 const {api:a,element}=api();
 a.state.traffic={generated_at:"2026-12-24T12:00:00Z",repositories:{
  first:{metadata_history:[{date:"2026-12-23",stars:5}],release_download_history:[{date:"2026-12-24",distributable_downloads:703}]},
  second:{metadata_history:[{date:"2026-12-24",stars:3}],release_download_history:[{date:"2026-12-23",downloads:900}]}
 }};
 a.renderCharts();
 const stars=element("chart-stars-history").innerHTML;
 assert.match(stars,/class="bar partial"/);
 assert.match(stars,/1\/2 repos reported/);
 assert.match(stars,/partial-coverage days/);
 const releases=element("chart-release-history").innerHTML;
 assert.match(releases,/class="clone partial"/);
 assert.doesNotMatch(releases,/2026-12-23: 900/);
});
