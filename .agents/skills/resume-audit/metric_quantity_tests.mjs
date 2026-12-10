import assert from 'node:assert/strict';
import {inspectMetricQuantities} from './metric_quantity.mjs';
const tests=[
 ['Handled 23 centimeters of cable.','Handled 23 cm of cable.','QUANTITY NOTATION REVIEW'],
 ['Measured 1 kilometer of cable.','Measured 1000 meters of cable.','QUANTITY NOTATION REVIEW'],
 ['Measured 2 kg of samples.','Measured 2000 grams of samples.','QUANTITY NOTATION REVIEW'],
 ['Measured 0.5 seconds.','Measured 500 ms.','QUANTITY NOTATION REVIEW'],
 ['Processed twenty-eight requests.','Processed 28 requests.','QUANTITY NOTATION REVIEW'],
 ['Processed 28 requests.','Processed twenty eight requests.','QUANTITY NOTATION REVIEW'],
 ['Processed 1,200 requests.','Processed one thousand two hundred requests.','QUANTITY NOTATION REVIEW'],
 ['Processed 28 jobs.','Processed 28 requests.','UNRESOLVED'],
 ['Measured 2 kg of samples.','Measured 2 grams of samples.','UNRESOLVED'],
 ['Measured 1 second.','Measured 1 meter.','UNRESOLVED'],
 ['Measured -5 ms.','Measured 5 ms.','UNRESOLVED'],
 ['Measured 1.5 ms.','Measured 1,5 ms.','UNRESOLVED'],
 ['Processed 10 requests.','Target: Processed ten requests.','UNRESOLVED'],
 ['Processed ten requests.','Processed eleven requests.','UNRESOLVED'],
 ['Processed 28 requests per day.','Processed twenty-eight requests per hour.','UNRESOLVED'],
 ['Processed 28 requests.','Processed 28 requests in simulation.','UNRESOLVED'],
 ['Processed 28 requests.','Did not process twenty-eight requests.','UNRESOLVED'],
 ['Processed 2 requests.','Processed 2 requests.','EXACT TEXT'],
 ['Built a queue.','Built a queue.','NOT APPLICABLE'],
];
for(const [text,fact,expected] of tests){const s=[{path:'bullet',text,evidenceIds:['F1']}],e=[{id:'F1',fact,confidence:'verified'}];assert.equal(inspectMetricQuantities(s,e).rows[0].priority,expected,text+' / '+fact);}
for(const props of [{pending:true},{scopeId:'P2'},{confidence:'metadata-only'},{sourceKind:'derived'},{quote:'Processed 5 jobs.'},{quote:'Processed 28 requests.',snippet:'Processed 5 requests.'}]){const e=[{id:'F1',fact:'Processed 28 requests.',confidence:'verified',...props}],s=[{path:'bullet',text:'Processed twenty-eight requests.',evidenceIds:['F1']}];assert.equal(inspectMetricQuantities(s,e).rows[0].priority,'UNRESOLVED');}
console.log(JSON.stringify({passed:tests.length+6}));
