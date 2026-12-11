import assert from 'node:assert/strict';
import {inspectWriting} from './writing.mjs';
const cases=[
 ['- I built a CLI.',['first-person-opener']],
 ['- We deployed a shared service.',['first-person-opener']],
 ['- Our team handled retries.',['first-person-opener']],
 ['- The importer was designed and implemented by me.',['explicit-self-passive']],
 ['- Assisted with triage.',['vague-opener']],
 ['- I/O latency fell after batching.',[]],
 ['- US deployment used a regional cache.',[]],
 ['- Repaired a service used by US customers.',[]],
 ['- Added a parser for "was built by me".',[]],
 ['- Supported a colleague during migration.',[]],
 ['- Built a parser responsible for validation.',[]],
 ['- Was responsible for the release.',['vague-opener']],
 ['- Implement retry logic.',[]],
 ['- Collaborated with a team to add retries.',[]],
 ['- Phase I started with migration.',[]],
 ['- I led an audit.',['first-person-opener']],
 ['- My responsibility was release testing.',['first-person-opener']],
 ['- A report was reviewed by us.',['explicit-self-passive']],
 ['- The report was reviewed by US engineers.',[]],
 ['- Participated in the on-call rotation.',['vague-opener']],
 ['- Tasked with data migration.',['vague-opener']],
 ['- Built a dynamic memory allocator.',[]],
 ['## Skills\n- I/O\n## Projects\n- Built a CLI.',[]],
 ['- Documented a command using “was built by me”.',[]],
 ['- Helped with a migration.',['vague-opener']],
 ['- Fixed an intermittent deadlock.',[]]
];
for(const [text,expected] of cases){
 const result=inspectWriting(text);
 assert.deepEqual(result.findings.map(x=>x.code),expected,text);
 assert.ok(!JSON.stringify(result).includes(text), 'no candidate text in diagnostic');
}
console.log(JSON.stringify({passed:cases.length}));
