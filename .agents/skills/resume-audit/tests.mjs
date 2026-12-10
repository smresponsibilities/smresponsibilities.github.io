import assert from 'node:assert/strict';

// Fictional, structured resumes. Values are illustrative, never derived from a real applicant.
export function audit(r) {
  const flags = new Set();
  const bullets = r.bullets ?? [];
  if (bullets.some(b => /\b(maximized ROI|enterprise-grade|world-class|cutting-edge|synergy)\b/i.test(b.text))) flags.add('filler');
  if (bullets.some(b => b.metric && b.evidence !== 'verified')) flags.add('unsupported-metric');
  if (bullets.some(b => b.metricKind && b.claimKind && b.metricKind !== b.claimKind)) flags.add('metric-semantics');
  if (bullets.some(b => b.suspect)) flags.add('suspect-analytics');
  if (bullets.some(b => b.shippedClaim && b.status !== 'shipped')) flags.add('unshipped-claim');
  if (bullets.some(b => b.confidential && !b.approved)) flags.add('confidentiality');
  const verbs = bullets.map(b => b.text.trim().split(/\s+/)[0].toLowerCase());
  if (new Set(verbs).size !== verbs.length) flags.add('repeated-verb');
  if (r.awards && new Set(r.awards).size !== r.awards.length) flags.add('duplicate-award');
  if (r.skills?.some(s => !s.demonstrated)) flags.add('unsupported-skill');
  if (r.links?.some(l => !/^https?:\/\//.test(l) || /YOUR_|example\.invalid/.test(l))) flags.add('placeholder-link');
  if (r.layout && (r.layout.pages !== 1 || r.layout.clipped || r.layout.bodyPt < 10 || r.layout.marginIn < 0.5)) flags.add('layout');
  if (r.research && (r.research.claimed > r.research.inspected || r.research.offerClaim && r.research.outcome !== 'offer')) flags.add('research-overclaim');
  if (r.public && r.privateFields?.length) flags.add('privacy');
  return [...flags].sort();
}
const b = (text, extra={}) => ({text,...extra});
export const cases = [
  {id:'01-filler',bad:{bullets:[b('Maximized ROI with enterprise-grade synergy.')]},expected:['filler'],fixed:{bullets:[b('Maintained a batch importer and documented failure handling.')]},repair:'Replace promotional language with a specific supported contribution.'},
  {id:'02-fabricated-speed',bad:{bullets:[b('Accelerated processing by 99%.',{metric:true,evidence:'unknown'})]},expected:['unsupported-metric'],fixed:{bullets:[b('Profiled the importer and removed redundant parsing.')]},repair:'Do not invent a baseline; use an evidenced implementation statement.'},
  {id:'03-downloads-as-users',bad:{bullets:[b('Acquired thousands of users.',{metric:true,evidence:'verified',metricKind:'downloads',claimKind:'people'})]},expected:['metric-semantics'],fixed:{bullets:[b('Recorded archive downloads.',{metric:true,evidence:'verified',metricKind:'downloads',claimKind:'downloads'})]},repair:'Label downloads as download events, never unique users.'},
  {id:'04-analytics-and-tests',bad:{bullets:[b('Reached active users.',{suspect:true}),b('Passed thousands of tests.',{metric:true,evidence:'verified',metricKind:'assertions',claimKind:'tests'})]},expected:['metric-semantics','suspect-analytics'],fixed:{bullets:[b('Instrumented internal testing.'),b('Added automated assertions.',{metric:true,evidence:'verified',metricKind:'assertions',claimKind:'assertions'})]},repair:'Exclude unresolved analytics; distinguish assertions and tests.'},
  {id:'05-roadmap',bad:{bullets:[b('Shipped cross-platform support.',{shippedClaim:true,status:'planned'})]},expected:['unshipped-claim'],fixed:{bullets:[b('Prototyped a platform adapter.',{shippedClaim:false,status:'planned'})]},repair:'Describe planned or experimental capability accurately.'},
  {id:'06-duplicates',bad:{bullets:[b('Built a parser.'),b('Built an importer.')],awards:['fictional award','fictional award']},expected:['duplicate-award','repeated-verb'],fixed:{bullets:[b('Built a parser.'),b('Implemented an importer.')],awards:['fictional award']},repair:'Use distinct natural verbs and retain the award once.'},
  {id:'07-skills',bad:{skills:[{name:'Unpracticed framework',demonstrated:false}]},expected:['unsupported-skill'],fixed:{skills:[{name:'Practiced language',demonstrated:true}]},repair:'Remove speculative skills; keep skills supported by work.'},
  {id:'08-layout-links',bad:{links:['YOUR_PROFILE_LINK'],layout:{pages:2,clipped:true,bodyPt:8,marginIn:0.2}},expected:['layout','placeholder-link'],fixed:{links:['https://example.org/profile'],layout:{pages:1,clipped:false,bodyPt:10,marginIn:0.5}},repair:'Use readable layout and verify the actual destination; synthetic link only.'},
  {id:'09-research',bad:{research:{claimed:100,inspected:3,outcome:'screening',offerClaim:true}},expected:['research-overclaim'],fixed:{research:{claimed:3,inspected:3,outcome:'screening',offerClaim:false}},repair:'Report exact inspected count and screening outcome.'},
  {id:'10-privacy',bad:{public:true,privateFields:['private contact field'],bullets:[b('Disclosed restricted workload.',{confidential:true,approved:false})]},expected:['confidentiality','privacy'],fixed:{public:true,privateFields:[],bullets:[b('Supported a data pipeline.')]},repair:'Remove private fields and unapproved employer information.'}
];
export function run() {
  const rows=[];
  for(const c of cases) {
    const actual=audit(c.bad);
    assert.deepEqual(actual,[...c.expected].sort(),c.id+' bad fixture');
    const repaired=audit(c.fixed);
    assert.deepEqual(repaired,[],c.id+' fixed control');
    rows.push({id:c.id,detected:actual,repair:c.repair,result:'PASS',fixedFlags:repaired});
  }
  return rows;
}
const results=run();
console.log(JSON.stringify({cases:results.length,assertions:results.length*2,results},null,2));
