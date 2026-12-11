// Optional manual decomposition of reviewed requirement alternatives.
// Never infer evidence from keyword presence, a job description or benchmark resume.
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
const states=['supported','restricted','not-met','unknown','partial'];
const categories=['required','preferred','eligibility','responsibility','unclear'];
const combine=(op,children)=>{
 if(op==='all'){
  if(children.includes('not-met'))return 'not-met';
  if(children.includes('unknown')||children.includes('partial'))return 'unknown';
  return children.includes('restricted')?'restricted':'supported';
 }
 if(children.includes('supported'))return 'supported';
 if(children.includes('restricted'))return 'restricted';
 if(children.every(s=>s==='not-met'))return 'not-met';
 return 'unknown';
};
export function evaluateLogic(packet){
 const errors=new Set(),fail=s=>errors.add(s);
 if(!obj(packet)||packet.schema!==1||!Array.isArray(packet.requirements)||!Array.isArray(packet.atoms)||!Array.isArray(packet.groups)||packet.requirements.length>2000||packet.atoms.length>2000||packet.groups.length>2000)return {status:'FAIL',issues:['invalid-input']};
 const reqs=new Map(),atoms=new Map(),groups=new Set();
 for(const r of packet.requirements){
  if(!obj(r)||!id(r.id)||!categories.includes(r.category)){fail('invalid-requirement');continue;}
  if(reqs.has(r.id))fail('duplicate-requirement');reqs.set(r.id,r);
 }
 for(const a of packet.atoms){
  if(!obj(a)||!id(a.id)||!id(a.requirementId)||!states.includes(a.state)||!Array.isArray(a.factIds)||a.factIds.some(v=>!id(v))||new Set(a.factIds).size!==a.factIds.length||typeof a.reviewed!=='boolean'){fail('invalid-atom');continue;}
  if(atoms.has(a.id))fail('duplicate-atom');atoms.set(a.id,a);
  if(!reqs.has(a.requirementId))fail('unknown-atom-requirement');
  if(['supported','restricted','not-met','partial'].includes(a.state)&&(!a.reviewed||!a.factIds.length))fail('unreviewed-atom-evidence');
 }
 const used=new Set(),rows=[];let visits=0;
 function walk(node,rid,depth,path){
  if(++visits>10000||depth>16){fail('logic-limit');return 'unknown';}
  if(!obj(node)||path.has(node)){fail('invalid-tree');return 'unknown';}
  if(Object.keys(node).length===1&&id(node.atomId)){
   const a=atoms.get(node.atomId);
   if(!a||a.requirementId!==rid){fail('unknown-or-cross-requirement-atom');return 'unknown';}
   if(used.has(a.id))fail('duplicate-atom-use');used.add(a.id);
   return a.state;
  }
  if(Object.keys(node).length!==2||!['all','any'].includes(node.op)||!Array.isArray(node.children)||node.children.length<2||node.children.length>100){fail('invalid-tree');return 'unknown';}
  const next=new Set(path);next.add(node);
  return combine(node.op,node.children.map(child=>walk(child,rid,depth+1,next)));
 }
 for(const g of packet.groups){
  if(!obj(g)||!id(g.requirementId)||!reqs.has(g.requirementId)||g.reviewed!==true){fail('invalid-or-unreviewed-group');continue;}
  if(groups.has(g.requirementId))fail('duplicate-group');groups.add(g.requirementId);
  const r=reqs.get(g.requirementId),state=walk(g.tree,g.requirementId,1,new Set());
  rows.push({id:r.id,category:r.category,state:state==='partial'?'unknown':state});
 }
 if([...atoms.keys()].some(k=>!used.has(k)))fail('unused-atom');
 if(errors.size)return {status:'FAIL',issues:[...errors].sort()};
 // Unmapped hard gates remain unresolved. An absence of evidence is not a proven blocker.
 const hard=[...reqs.values()].filter(r=>r.category==='eligibility');
 const lookup=new Map(rows.map(r=>[r.id,r.state]));
 const vals=hard.map(r=>lookup.get(r.id)??'unknown');
 const eligibility=!vals.length?'NOT TESTED':vals.includes('not-met')?'NOT MET':vals.some(s=>s==='unknown')?'UNKNOWN':vals.includes('restricted')?'RESTRICTED':'SUPPORTED';
 return {status:'REVIEW',issues:[],rows,eligibility,unmappedRequirements:[...reqs.keys()].filter(k=>!groups.has(k)).length,limitations:'Logic over manually reviewed input states only. Review fact IDs against the private candidate ledger, confirm atom decomposition against full JD and verify each evidence claim. NOT MET requires positive evidence of noncompliance. No score or hiring decision.'};
}
