import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildProjectVisuals} from '../src/data/projectCardVisuals.mjs';
test('all 16 project cards resolve to local assets and complete visual markup',()=>{const {cards,images}=buildProjectVisuals();assert.equal(Object.keys(cards).length,16);assert.deepEqual(Object.values(cards).map(c=>c.number).sort(),Array.from({length:16},(_,i)=>String(i+1).padStart(3,'0')));for(const card of Object.values(cards)){assert.match(card.art,/<figure/);assert.doesNotMatch(card.art,/data-asset=|data-evidence=/);for(const m of card.art.matchAll(/src="\/projects\/card-visuals\/([^"]+)"/g)){assert.ok(images.get(m[1])?.length>0,m[1]);}}assert.match(cards.QuizDeck.art,/data-answer="true"/);assert.match(cards['TaskFlow & Daily Quotes'].art,/Mark Twain/);});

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
      if(!['v1b.png','v6.png','v10.png','v14.png'].includes(filename)) assert.ok(Object.values(cards).some(c=>c.art.includes('href="/projects/card-visuals/'+filename+'"')),filename+' original link missing');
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
  assert.equal(createHash('sha1').update('blob '+home.length+'\0').update(home).digest('hex'),'6af2e41923d5bff513ca89c16d20e33bb05ae20b');
  assert.equal(home.readUInt32BE(16),1080);
  assert.equal(home.readUInt32BE(20),2340);
  const art=cards['Productivity Caller'].art;
  assert.match(art,/v1\.png[\s\S]*catcaller-home-original\.png/);
  assert.doesNotMatch(art,/v1b\.png/);
  assert.match(art,/Actual CatCaller Today home screen/);
});


test('five approved fresh captures preserve source bytes, dimensions, original links and honest captions',async()=>{
  const {readFileSync}=await import('node:fs');
  const {createHash}=await import('node:crypto');
  const {cards,images}=buildProjectVisuals();
  const expected=[
  [
    "ClickHouse Data Ingestion Tool",
    "006-clickhouse-import.png",
    "e0142c73eda1ecfc0a0e11d7983d6cde1d45cf7076d3ada5a07f289de2c1c1ba",
    "no database connection"
  ],
  [
    "JobScraper Hourly",
    "008-jobscraper-catalogue.png",
    "3e53b851ec226373136a62921749801123c37839364f82b7a52e58b2a8feb355",
    "public catalogue data"
  ],
  [
    "Postie",
    "010-postie-response.png",
    "68cc7ad60c9e4df0dcc2be3eadae56a18778a5edb57f95bc520b5c0dcadd4c30",
    "test endpoint"
  ],
  [
    "Python Game Arcade",
    "012-gamehub-hangman.png",
    "4f942854781a9c59d0af861e7ba02e8f642ff467c2557ac1fd32babdfa71f6fa",
    "live local gameplay"
  ],
  [
    "Terminal Wordle",
    "014-wordle-wasm.png",
    "121e9a5375efef5a2207969b3fc379df17ddbd7e1bc1095c177ef823c02e876f",
    "test word and guesses"
  ]
];
  for(const [name,file,sha,caption] of expected){
    const bytes=images.get(file);assert.ok(bytes,file);
    assert.deepEqual(bytes,readFileSync('docs/project-card-review/fresh-captures/'+file));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),sha);
    assert.equal(bytes.readUInt32BE(16),2560);assert.equal(bytes.readUInt32BE(20),1700);
    assert.ok(cards[name].art.includes('src="/projects/card-visuals/'+file+'"'));
    assert.ok(cards[name].art.includes('href="/projects/card-visuals/'+file+'"'));
    assert.ok(cards[name].art.includes(caption));
    assert.doesNotMatch(cards[name].art,/evidence-frame/);
  }
  assert.equal(Object.values(cards).filter(c=>expected.some(([,file])=>c.art.includes('src="/projects/card-visuals/'+file+'"'))).length,5);
  assert.match(cards.Clickless.art,/v13\.gif/);
  assert.match(cards['Shopify Insights'].art,/v5\.svg/);
});


test('native Clickless simulator evidence is the exact macOS QA capture',async()=>{
  const {createHash}=await import('node:crypto');
  const {images}=buildProjectVisuals();
  const bytes=images.get('clickless-native-settings.png');
  assert.ok(bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),'6a6e50ce9c0958e50398601a8a966b04b2305a54f64895baf2f2a63062af1532');
  assert.equal(bytes.readUInt32BE(16),960);assert.equal(bytes.readUInt32BE(20),788);
});

test('Gem Bluff uses the exact browser-captured social artwork',async()=>{const {readFileSync}=await import('node:fs');const {cards,images}=buildProjectVisuals();const bytes=images.get('016-gem-bluff.png');assert.deepEqual(bytes,readFileSync('public/candy-elimination-game/assets/og-gem-bluff.png'));assert.equal(bytes.readUInt32BE(16),1200);assert.equal(bytes.readUInt32BE(20),630);assert.equal(cards['Gem Bluff'].number,'016')});
