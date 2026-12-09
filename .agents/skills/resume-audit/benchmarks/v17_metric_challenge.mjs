// Synthetic, frozen detector cases. Compare review-needed cues, not full resume quality.
// Shared raw claim sites and source entries; no gold fields passed to detectors.
const e=(fact,id='F1',confidence='verified')=>({id,fact,confidence});
const c=(id,text,evidence,expected,ids=['F1'])=>({id,site:{path:'bullet',text,evidenceIds:ids},evidence,expected});
export const cases=[
 c('M01','Processed 300 downloads.',[e('Processed 300 downloads.')],false),
 c('M02','Reached 300 users.',[e('Recorded 300 downloads.')],true),
 c('M03','Served 40 customers.',[e('Served 40 customers.')],false),
 c('M04','Served 50 customers.',[e('Served 40 customers.')],true),
 c('M05','Reduced latency by 40%.',[e('Reduced latency by 40%.')],false),
 c('M06','Reduced latency by 40%.',[e('Reduced storage cost by 40%.')],true),
 c('M07','Improved throughput by 20%.',[e('Target: improved throughput by 20%.')],true),
 c('M08','Reduced errors by 20%.',[e('Did not reduce errors by 20%.')],true),
 c('M09','Processed 120 jobs.',[e('Processed 120 jobs.')],false),
 c('M10','Processed 120 jobs.',[e('Processed 12 jobs.')],true),
 c('M11','Passed 80 tests.',[e('Defined 80 assertions.')],true),
 c('M12','Passed 80 tests.',[e('Passed 80 tests.')],false),
 c('M13','Measured 18 MB RSS.',[e('Measured 18 MB RSS.')],false),
 c('M14','Measured 18 MB RSS.',[e('Measured 8 MB RSS.')],true),
 c('M15','Measured -5 ms offset.',[e('Measured 5 ms offset.')],true),
 c('M16','Measured 1.5 ms delay.',[e('Measured 1-5 ms delay.')],true),
 c('M17','Published 2 releases.',[e('Published 2 releases.','F2'),e('Published 1 release.')],true),
 c('M18','Published 2 releases.',[e('Published 2 releases.','F2')],true),
 c('M19','Published 2 releases.',[e('Published 2 releases.','F1','metadata-only')],true),
 c('M20','Used Python 3.11.',[e('Used Python 3.11.')],false),
 c('M21','Added C++ error handling.',[e('Added C++ error handling.')],false),
 c('M22','Built a queue.',[e('Built a queue.')],false),
 c('M23','Saved $2 million.',[e('Saved $2 million.')],false),
 c('M24','Saved $2 million.',[e('Saved $2 thousand.')],true),
 c('M25','Processed 500 requests.',[e('Processed 500 requests.')],false),
 c('M26','Processed 500 requests.',[e('Processed 500 requests.','F2')],true,[]),
 c('M27','Handled 40.0% of requests.',[e('Handled 40% of requests.')],true), // exact quotation review needed, not a factual contradiction
 c('M28','Used 12 workers.',[e('Used 12 workers.')],false),
 c('M29','Used 12 workers.',[e('Used 12 workers in simulation.')],true),
 c('M30','Reduced 80 ms to 40 ms.',[e('Reduced 80 ms to 40 ms.')],false)
];
export function grade(labels,vectors){
 return vectors.map(v=>{
  if(v.flags.length!==labels.length||v.flags.some(x=>typeof x!=='boolean'))throw Error('invalid vector');
  let tp=0,tn=0,fp=0,fn=0;
  labels.forEach((g,i)=>{if(g&&v.flags[i])tp++;else if(!g&&!v.flags[i])tn++;else if(!g)fp++;else fn++;});
  return {opaque:v.opaque,tp,tn,fp,fn,correct:tp+tn,total:labels.length};
 });
}
