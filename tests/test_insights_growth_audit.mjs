import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../public/insights/growth-audit.html',import.meta.url),'utf8');
const dashboard=readFileSync(new URL('../public/insights/index.html',import.meta.url),'utf8');
test('growth audit is discoverable from existing insights',()=>assert.match(dashboard,/href="\/insights\/growth-audit.html"/));
test('growth audit uses public snapshot, not secrets or live authenticated API',()=>{assert.match(html,/fetch\('\.\/traffic.json'/);assert.doesNotMatch(html,/api.github.com|Authorization:|INSIGHTS_TRAFFIC_TOKEN/);});
test('growth audit shows traffic, daily stars, discovery, adoption and engineering',()=>{for(const id of ['daily','stars','projects','sources','adoption','engineering','coverage'])assert.match(html,new RegExp('id="'+id+'"'));});
test('missing buckets are not displayed as zero and release path uniques are qualified',()=>{assert.match(html,/vc\?fmt\(v\):'—'/);assert.match(html,/may count the same visitor repeatedly/);});
test('HTML script has valid JavaScript syntax',async()=>{const {Script}=await import('node:vm');const script=html.split('<script>')[1]?.split('</script>')[0];assert.ok(script);assert.doesNotThrow(()=>new Script(script));});

test('rendering separates sources and preserves unavailable, withheld and observed values',async()=>{
  const {runInNewContext}=await import('node:vm');
  const elements=new Map();
  const dom={getElementById(id){if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',value:''});return elements.get(id);}};
  const data={generated_at:'2026-12-27',window:'synthetic test data',repositories:{
    diypets:{metadata_history:[{date:'2026-12-22',stars:8,forks:3},{date:'2026-12-24',stars:9,forks:3},{date:'2026-12-25',stars:11,forks:4}],
      release_asset_intervals:[{start:'2026-12-23T01:00:00Z',end:'2026-12-24T01:00:00Z',state:'counter_reset',downloads:null}],
      package_daily_downloads:{state:'partial',daily:[{date:'2026-12-25',downloads:null},{date:'2026-12-26',downloads:56}]},
      github_activity:{endpoint_page_cap:100,review_pr_cap:8,windows:{'30':{start:'2026-11-27',end_exclusive:'2026-12-27',roles:{
        issue_authors:{coverage:'partial',groups:{external:{state:'suppressed',value:null},unknown:{state:'sample',value:5}}},
        reviewers:{coverage:'unavailable',groups:{external:{state:'unavailable',value:null}}}
      }}}}
    }}, website_reports:{ga4:{state:'partial',date_basis:'GA4 property local date',start:'2026-12-23',end:'2026-12-24',observed_days:1,returned_days:1,daily:[
       {date:'2026-12-23',sessions:null,engagedSessions:null,state:'missing'},{date:'2026-12-24',sessions:100,engagedSessions:36,state:'observed'}]},
    search_console:{state:'not_connected',daily:[]}, cta:{state:'not_enabled',daily:[]}}};
  dom.getElementById('activity-window').value='30';
  const get=id=>elements.get(id).innerHTML;
  await runInNewContext(html.split('<script>')[1].split('</script>')[0],{document:dom,fetch:async()=>({ok:true,json:async()=>data})});
  assert.match(get('website-reports'),/GA4 engagement.+Partial coverage/);
  assert.match(get('website-reports'),/Search Console.+Not connected/);
  assert.match(get('provider-ga4'),/<td>100<\/td><td>36<\/td><td>Observed/);
  assert.match(get('provider-ga4'),/<td>—<\/td><td>—<\/td><td>No row returned/);
  assert.match(get('activity'),/Withheld/);
  assert.match(get('activity'),/Review submitted.+Not observed/);
  assert.match(get('asset-intervals'),/<td>—<\/td><td>Counter reset/);
  assert.match(get('crate-daily'),/<td>56<\/td>/);
  assert.match(get('stars'),/<td>2026-12-24<\/td><td>9<\/td><td>—/);
  assert.match(get('stars'),/<td>2026-12-25<\/td><td>11<\/td><td>2/);
  assert.doesNotMatch(get('summary'),/<strong>0<\/strong>GitHub views/);
});

test('project CTA is inert unless a trusted allowlisted click has current explicit consent',async()=>{
  const {reportProjectCta}=await import('../public/insights/project-cta.mjs');
  const origin='https://shivammahajan.com';
  const events=[];
  let consent=false;
  const adapter={hasAnalyticsConsent:()=>consent,record:(...args)=>events.push(args)};
  const make=(url,trusted=true)=>({isTrusted:trusted,button:0,target:{closest:()=>({href:url})}});
  assert.equal(reportProjectCta(make('/diypets/'),undefined,origin),false);
  assert.equal(reportProjectCta(make('/diypets/'),adapter,origin),false);
  consent=true;
  assert.equal(reportProjectCta(make('/diypets/',false),adapter,origin),false);
  assert.equal(reportProjectCta(make('/postie/?secret=value'),adapter,origin),false);
  assert.equal(reportProjectCta(make('https://example.com/diypets/'),adapter,origin),false);
  assert.equal(reportProjectCta(make('/clickless/install/'),adapter,origin),true);
  consent=false;
  assert.equal(reportProjectCta(make('/clickless/install/'),adapter,origin),false);
  assert.deepEqual(events,[['insights_project_cta']]);
  assert.doesNotMatch(readFileSync(new URL('../public/insights/project-cta.mjs',import.meta.url),'utf8'),/fetch\(|sendBeacon|gtag|cookie|localStorage/);
});
