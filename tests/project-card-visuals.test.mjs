import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildProjectVisuals} from '../src/data/projectCardVisuals.mjs';
test('all 15 approved cards resolve to local assets and complete visual markup',()=>{const {cards,images}=buildProjectVisuals();assert.equal(Object.keys(cards).length,15);assert.deepEqual(Object.values(cards).map(c=>c.number).sort(),Array.from({length:15},(_,i)=>String(i+1).padStart(3,'0')));for(const card of Object.values(cards)){assert.match(card.art,/<figure/);assert.doesNotMatch(card.art,/data-asset=|data-evidence=/);for(const m of card.art.matchAll(/src="\/projects\/card-visuals\/([^"]+)"/g)){assert.ok(images.get(m[1])?.length>0,m[1]);}}assert.match(cards.QuizDeck.art,/data-answer="true"/);assert.match(cards['TaskFlow & Daily Quotes'].art,/Mark Twain/);});

test('reviewed previews are interactive, local and accessible',()=>{const {cards}=buildProjectVisuals();const quiz=cards.QuizDeck.art;assert.match(quiz,/persistent two-way connection/);assert.match(quiz,/data-answer="true">WebSocket/);assert.equal([...quiz.matchAll(/data-answer=/g)].length,4);const task=cards['TaskFlow & Daily Quotes'].art;assert.match(task,/class="task-form"/);assert.match(task,/type="reset">Cancel/);assert.match(task,/type="submit">Add Task/);assert.equal([...task.matchAll(/aria-label="Color #/g)].length,8);assert.match(task,/aria-live="polite"/);assert.doesNotMatch(task,/\son(?:click|submit)=|\binert\b/);});

test('approved source screenshots retain exact bytes and original-resolution links',async()=>{
  const {readFileSync}=await import('node:fs');
  const {cards,images}=buildProjectVisuals();
  let originals=0;
  for(let i=1;i<=7;i++){
    const html=readFileSync('docs/project-card-review/original-'+i+'.html','utf8');
    const assets=JSON.parse(html.match(/const assets=(\{.*?\});document/s)[1]);
    for(const [key,value] of Object.entries(assets)){
      const match=value.match(/^data:image\/(png|jpeg|gif);base64,(.*)$/s);
      if(!match) continue;
      const filename=key+'.'+(match[1]==='jpeg'?'jpg':match[1]);
      const bytes=Buffer.from(match[2],'base64');
      assert.deepEqual(images.get(filename),bytes,filename+' source bytes altered');
      if(filename !== 'v1b.png') assert.ok(Object.values(cards).some(c=>c.art.includes('href="/projects/card-visuals/'+filename+'"')),filename+' original link missing');
      originals++;
    }
  }
  assert.equal(originals,10);
});

test('CatCaller keeps incoming call first and uses exact native home screen second',async()=>{
  const {createHash}=await import('node:crypto');
  const {cards,images}=buildProjectVisuals();
  const home=images.get('catcaller-home-original.png');
  assert.ok(home);
  assert.equal(createHash('sha1').update('blob '+home.length+'\0').update(home).digest('hex'),'7fa8e749f93e492028f017705b37e207218d85f0');
  assert.equal(home.readUInt32BE(16),1080);
  assert.equal(home.readUInt32BE(20),2340);
  const art=cards['Productivity Caller'].art;
  assert.match(art,/v1\.png[\s\S]*catcaller-home-original\.png/);
  assert.doesNotMatch(art,/v1b\.png/);
  assert.match(art,/Actual CatCaller Today home screen/);
});
