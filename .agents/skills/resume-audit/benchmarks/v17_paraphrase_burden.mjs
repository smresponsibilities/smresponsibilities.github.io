// Separate paraphrase-burden track: positive = semantic inconsistency worth investigating.
// Safe paraphrases are negative even if exact-text review intentionally flags them.
const c=(id,text,fact,expected)=>({id,site:{path:'bullet',text,evidenceIds:['F1']},evidence:[{id:'F1',fact,confidence:'verified'}],expected});
export const cases=[
 c('P01','Processed 500 requests.','Handled 500 requests.',false),
 c('P02','Saved $2 million.','Saved $2M.',false),
 c('P03','Reduced latency by 40.0%.','Reduced latency by 40%.',false),
 c('P04','Served 40 customers.','Served 40 clients.',false),
 c('P05','Handled 120 jobs per run.','Processed 120 jobs per run.',false),
 c('P06','Measured 18 MB of resident memory.','Measured 18 MB RSS.',false),
 c('P07','Reached 500 unique users.','Recorded 500 sessions.',true),
 c('P08','Saved $2 million annually.','Saved $2 million over five years.',true),
 c('P09','Reduced latency by 40%.','Reduced test runtime by 40%.',true),
 c('P10','Processed 120 jobs concurrently.','Processed 120 jobs sequentially.',true)
];
