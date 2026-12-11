// Frozen synthetic text-lint development cases; not independent human/model judgments.
export const cases=[
 ['T01','- Built a C parser.\n- Built a C++ parser.', ['repeated-opener'],2],
 ['T02','- Built a C# parser.\n- Built a C++ parser.', ['repeated-opener'],2],
 ['T03','- Built a NET service.\n- Built a .NET service.', ['repeated-opener'],2],
 ['T04','- Mapped the foo_bar field.\n- Mapped the foobar field.', ['repeated-opener'],2],
 ['T05','- Recorded -5 ms offset.\n- Recorded 5 ms offset.', ['repeated-opener'],2],
 ['T06','- Measured 1.5 ms delay.\n- Measured 1-5 ms delay.', ['repeated-opener'],2],
 ['T07','- Built an API.\n- Built an API', ['duplicate-bullet','repeated-opener'],2],
 ['T08','- **Built** an API.\n- Built an API.', ['duplicate-bullet','repeated-opener'],2],
 ['T09','- Fixed cafe\u0301 parsing.\n- Fixed café parsing.', ['duplicate-bullet','repeated-opener'],2],
 ['T10','## Projects\n- Built an importer.\n## Skills and Tools\n- Java\n- Java', [],1],
 ['T11','## Education\n- Coursework\n## Research\n- Implemented a solver.', [],1],
 ['T12','## Skills\n- C++\n## Selected Projects\n- Built a solver.', [],1],
 ['T13','## Work Experience\n- Repaired a race condition.', [],1],
 ['T14','- Configured an end-to-end TLS test.', [],1],
 ['T15','- Built world-class solutions.', ['promotional-language'],1],
 ['T16','- Built an API.\n- Built  an API.', ['duplicate-bullet','repeated-opener'],2],
 ['T17','- Published [project](https://example.org/repo).', [],1],
 ['T18','## Skills\n- Java\n## Publications\n- Developed a method.', [],1],
 ['T19','- Built a queue\n  processing 20 jobs.', [],1],
 ['T20','- Built an API.\n- Built a CLI.', ['repeated-opener'],2],
];
export function evaluate(inspectWriting){
 return cases.map(([id,input,expected,count])=>{const r=inspectWriting(input);const actual=r.findings.map(f=>f.code).sort();return {id,expected,actual,expectedBulletCount:count,actualBulletCount:r.bulletCount,correct:JSON.stringify(actual)===JSON.stringify(expected)&&count===r.bulletCount}});
}
