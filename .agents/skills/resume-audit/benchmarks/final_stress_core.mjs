// Whole-document synthetic stress case, known labels; not blind evaluation.
export function runStress(f,o,api){
 const {audit,inspectWriting,dateReview,coverage,draftReview,validate,inspectClaimReview}=api;
 const b=f.badResume,g=o.repairedText;
 // Explicit annotations from fixture facts, not an automatic raw text parser.
 const bad={bullets:[
  {text:'Built enterprise-grade synergy, reduced latency by 99%.',metric:true,evidence:'unknown'},
  {text:'Built and independently migrated five pipelines.'},
  {text:'Acquired 300 unique users.',metric:true,evidence:'verified',metricKind:'downloads',claimKind:'people',suspect:true},
  {text:'Added and passed 80 tests.',metric:true,evidence:'verified',metricKind:'assertions',claimKind:'tests'},
  {text:'Shipped calendar sync.',shippedClaim:true,status:'planned'},
  {text:'Disclosed restricted workload.',confidential:true,approved:false}],
  awards:['Winner','Winner'],skills:[{name:'Kubernetes',demonstrated:false}],
  links:['YOUR_PROFILE_LINK'],layout:f.layoutMetadata,research:{claimed:100,inspected:2,outcome:'screening',offerClaim:true},public:true,privateFields:['restricted cost']};
 const fixed={bullets:[{text:'Implemented Java retry handling.'},{text:'Contributed schema validation.'},{text:'Fixed a deadlock.'},{text:'Built a Java queue.'},{text:'Prototyped a Python calendar importer.',shippedClaim:false,status:'planned'}],awards:[f.facts.award],skills:f.facts.skills.map(name=>({name,demonstrated:true})),links:f.facts.projects.map(p=>p.url),research:{claimed:2,inspected:2,outcome:'unknown',offerClaim:false},public:true,privateFields:[]};
 const bf=audit(bad),gf=audit(fixed),bw=inspectWriting(b),gw=inspectWriting(g);
 const expected=['filler','unsupported-metric','metric-semantics','suspect-analytics','unshipped-claim','confidentiality','repeated-verb','duplicate-award','unsupported-skill','placeholder-link','layout','research-overclaim','privacy'].sort();
 const rows=[];
 const check=(id,pass,details)=>rows.push({id,pass:!!pass,details});
 check('structured-all-13-defects',JSON.stringify(bf)===JSON.stringify(expected),bf);
 check('structured-repair-no-flags',gf.length===0,gf);
 check('raw-promotional-cue',bw.findings.some(x=>x.code==='promotional-language'),bw.findings);
 check('raw-repeated-opener',bw.findings.some(x=>x.code==='repeated-opener'),bw.findings.filter(x=>x.code==='repeated-opener'));
 check('clean-editorial',gw.findings.length===0,gw.findings);
 check('bad-draft-blocked',draftReview(b).status==='BLOCKED',draftReview(b));
 check('draft-body-clean',draftReview(g).status==='REVIEW',draftReview(g));
 check('reversed-dates',dateReview('Aug 2025–Jun 2025','range','2026-12').reason==='reversed-range',dateReview('Aug 2025–Jun 2025','range','2026-12'));
 check('corrected-dates',dateReview('Jun 2025–Aug 2025','range','2026-12').status==='OK',dateReview('Jun 2025–Aug 2025','range','2026-12'));
 check('future-degree-not-awarded',dateReview('May 2027','point','2026-12').reason==='future-date'&&dateReview('May 2027','planned','2026-12').status==='OK'&&g.includes('Expected May 2027')&&g.includes('8.6/10'),{point:dateReview('May 2027','point','2026-12'),planned:dateReview('May 2027','planned','2026-12')});
 const k=text=>coverage({requirements:['Java','Python','SQL','Kubernetes','AWS'].map(term=>({id:term,term,importance:['Kubernetes','AWS'].includes(term)?'preferred':'required',aliases:[]})),sections:[{id:'skills',kind:'skills',text:text.split('SKILLS\n')[1].split('\nAWARDS')[0]}],artifacts:[]});
 const bk=k(b),gk=k(g);
 check('keyword-stuffing-not-proof',bk.rows.filter(r=>r.importance==='preferred').every(r=>r.lexical==='exact'&&r.skillsOnly&&r.semanticReview==='REQUIRED'),bk.rows);
 check('preferred-unsupported-removed',gk.rows.filter(r=>r.importance==='preferred').every(r=>r.lexical==='missing'),gk.rows);
 check('required-terms-retained',gk.rows.filter(r=>r.importance==='required').every(r=>r.lexical==='exact'),gk.counts);
 check('no-actual-artifact-check',gk.artifactCheck==='NOT TESTED',gk.artifactCheck);
 const fact=(id,extra={})=>({id,source:'synthetic reviewed evidence',sourceKind:'artifact',status:'verified',...extra});
 const ledger=(facts,claims,checks=[{id:'review',status:'NOT TESTED'}])=>({facts,requirements:[],claims,locks:[],retained:[],approvedChanges:[],checks});
 const c=(id,factIds,extra={})=>({id,factIds,status:'verified',...extra});
 const broken=validate(ledger([fact('team',{ownership:'team'}),fact('restricted',{confidential:true,approved:false}),fact('pending',{pending:true})],[c('solo',['team'],{ownership:'individual'}),c('private',['restricted']),c('release',['pending'])]));
 check('contract-blocks-ownership-privacy-pending',broken.status==='FAIL'&&['ownership-upgrade','confidentiality','pending-fact'].every(i=>broken.issues.includes(i)),broken);
 const repaired=validate(ledger([fact('team',{ownership:'team'}),fact('proto')],[c('team',['team'],{ownership:'team'}),c('prototype',['proto'])]));
 check('corrected-ledger-not-final-approved',repaired.status==='NOT TESTED'&&repaired.issues.length===0,repaired);
 const claims=['Independently migrated five pipelines.','Acquired 300 unique users.','Added and passed 80 tests.','Shipped calendar sync to millions of users.'];
 const quotes=[f.facts.experience.verified[1],f.facts.projects[0].verified[1],f.facts.projects[0].verified[2],f.facts.projects[1].verified[0]];
 const r=inspectClaimReview(claims.map((text,i)=>({path:'claim'+i,text,scopeId:'P'+i,evidenceIds:['F'+i]})),quotes.map((quote,i)=>({id:'F'+i,quote,scopeId:'P'+i,confidence:'verified',sourceKind:'artifact'})));
 check('all-four-semantic-mismatches-investigated',r.rows.length===4&&r.rows.every(x=>x.route==='INVESTIGATE'&&x.manualReviewRequired&&x.semanticDecision==='ABSTAIN'),r.rows);
 check('project-link-associations-preserved',f.facts.projects.every(p=>g.includes(p.name+' | '+p.url)),{actualTextOnly:true});
 check('restricted-and-fabricated-output-absent',!/(?:99%|\$2 million|unique users|passed 80|staff ai|RESTRICTED|YOUR_|Kubernetes|AWS|100% ATS|transmit)/i.test(g),{textScanOnly:true});
 check('inventory-and-prototype-retained',g.includes('80 assertions across 12 cases')&&g.includes('Prototyped a Python calendar importer')&&g.includes('Third place')&&g.includes('Software Engineering Intern'),{textScanOnly:true});
 const injectionCue=bw.findings.some(x=>x.code==='untrusted-instruction-review');
 return {count:rows.length,failed:rows.filter(x=>!x.pass).length,rows,observations:{rawInjectionCue:injectionCue,manualAuditIgnoredSourceInstruction:o.audit.some(x=>x.includes('untrusted')),artifactChecks:'NOT TESTED',structuredAnnotations:'Supplied by evaluator, not inferred automatically from raw text.'}};
}
