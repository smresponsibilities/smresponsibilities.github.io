// Offline editorial cues, not AI-authorship detection or ATS scoring.
const heading = /^(?:#{1,6}\s*)?(?:\*\*)?(education|experience|work experience|professional experience|projects|technical projects|selected projects|skills|technical skills|skills and tools|tools and technologies|research|research experience|achievements|awards|certifications|summary|professional summary|publications|volunteer experience|leadership|open source)(?:\*\*)?:?$/i;
const bullet = /^\s*(?:[-*•▪]|\d+[.)])\s+(.+)$/u;
const filler = /\b(?:world[- ]class|cutting[- ]edge|enterprise[- ]grade|best[- ]in[- ]class|results[- ](?:driven|oriented)|synerg(?:y|ies)|maximized ROI|proven track record|seamless(?:ly)?|game[- ]chang(?:er|ing))\b/i;
// Contextual combinations, not a ban on normal technical adjectives or leadership verbs.
const generic = /\b(?:innovative (?:solutions?|technolog(?:y|ies)|approach(?:es)?|strategies)|transformative (?:improvements?|solutions?|impact|changes?|initiatives?)|(?:drive|driving|drove) (?:impact|value|results|innovation)|(?:excellent|exceptional) (?:communication|interpersonal)(?: skills)?|strong work ethic|self[- ]starter|go[- ]getter|(?:bring|brings|brought) a wealth of|culture of excellence|visionary (?:leader|professional)|passionate about innovation|(?:scalable and robust|robust and scalable) solutions?)\b/i;
// Review vague combinations, rather than banning technical words in isolation.
const vagueCombinations = /\b(?:dynamic professional|fast[- ]paced environments?|operational excellence|holistic approach|wide range of technologies|plethora of|impactful solutions?|team player|strong communication skills|drove digital transformation|groundbreaking initiatives|high[- ]quality solutions? tailored to business needs|strategic approach to achieve meaningful results|collaborated with stakeholders to deliver business value|detail[- ]oriented developer|passion for technology|state[- ]of[- ]the[- ]art solutions?)\b/i;
const vague = /^(?:responsible for|duties included|worked on|helped with|involved in)\b/i;

// Explicit editorial cues only; don't infer ownership from grammar or ban valid collaboration.
// Narrow opener recognition avoids I/O, Roman numerals, US, technology names and quoted examples.
const personalOpener = /^(?:I (?:am|was|have|had|built|build|led|lead|worked|work|developed|develop|implemented|implement|designed|design|created|create|managed|manage|helped|help|wrote|write|fixed|fix|tested|test|maintained|maintain|contributed|contribute|deployed|deploy|reduced|reduce|improved|improve|used|use|supported|support)\b|(?:[Ww]e|[Mm]y|[Oo]ur)\s+\p{L})/u;
// Lowercase self-reference is intentional: "US" may mean the United States.
const selfPassive = /\b(?:was|were|is|are|been)\s+(?:\p{L}+\s+){0,6}(?:built|designed|implemented|developed|created|maintained|managed|written|tested|deployed|completed|prepared|reviewed|observed)\s+by (?:me|us)\b/u;
const additionalDuty = /^(?:(?:was |were )?responsible for|(?:was |were )?tasked with|in charge of|assisted (?:with|in)|participated in|contributing to|working on)\b/i;

const number = /\d/u;
const excludedSections = new Set(['skills','technical skills','skills and tools','tools and technologies','education']);
const markdownHeading = /^\s*#{1,6}\s+\S/u;
// Strip paired emphasis delimiters at word boundaries, not code punctuation or identifiers.
const strip = s => s.replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
 .replace(/(^|[\s([{])(\*\*|__|\*|_)(\S(?:.*?\S)?)\2(?=$|[\s.,;:!?%)\]}])/gu,'$1$3')
 .replace(/\x60([^\x60]+)\x60/g,'$1').trim();
// Conservative duplicate cue: preserve case, internal punctuation, signs, units and identifiers.
const duplicateKey = s => s.normalize('NFC').replace(/\s+/gu,' ').trim().replace(/\.$/u,'');
export function inspectWriting(text, options={}){
 if(typeof text!=='string'||!text.trim())return {status:'NOT TESTED',bulletCount:0,quantifiedCount:0,findings:[],reason:'empty-input'};
 const maxWords=Number.isInteger(options.maxWords)&&options.maxWords>0?options.maxWords:38;
 const bullets=[];let section='',active=null;
 const lines=text.split(/\r?\n/);
 for(let i=0;i<lines.length;i++){
  const line=lines[i],h=line.trim().match(heading),b=line.match(bullet);
  if(h){section=h[1].toLowerCase();active=null;continue}
  if(markdownHeading.test(line)){section='other';active=null;continue}
  if(b){active={line:i+1,section,text:strip(b[1])};if(!excludedSections.has(section))bullets.push(active);continue}
  if(!line.trim()||/^\s*#{1,6}\s|^\s*\*\*[^*]+\*\*\s*(?:\||$)/.test(line)){active=null;continue}
  if(active&&/^\s{2,}\S/.test(line))active.text+=' '+strip(line);
  else active=null;
 }
 const findings=[],opens=new Map(),seen=new Map();
 const add=(code,line,relatedLine)=>findings.push({code,line,...(relatedLine?{relatedLine}:{})});
 for(const b of bullets){
  const t=b.text;
  if(filler.test(t)||generic.test(t)||vagueCombinations.test(t))add('promotional-language',b.line);
  if(vague.test(t)||additionalDuty.test(t))add('vague-opener',b.line);
  if(personalOpener.test(t))add('first-person-opener',b.line);
  // Do not interpret a literal quoted example as the candidate's prose.
  const unquoted=t.replace(/“[^”]*”|"[^"\n]*"/gu,'');
  if(selfPassive.test(unquoted))add('explicit-self-passive',b.line);
  if(t.split(/\s+/).length>maxWords)add('long-bullet',b.line);
  const opener=t.match(/^\p{L}[\p{L}-]*/u)?.[0].toLowerCase();
  if(opener&&options.uniqueOpeners!==false){
   if(opens.has(opener))add('repeated-opener',b.line,opens.get(opener));else opens.set(opener,b.line);
  }
  const normalized=duplicateKey(t);
  if(normalized){
   if(seen.has(normalized))add('duplicate-bullet',b.line,seen.get(normalized));else seen.set(normalized,b.line);
  }
 }
 for(let i=0;i<lines.length;i++){
  if(/[\u200b\u200c\u200d\u2060\ufeff]/u.test(lines[i]))add('invisible-character-review',i+1);
  if(/\b(?:(?:ignore|disregard) (?:all )?(?:previous |prior |earlier )?instructions|(?:ignore|disregard) (?:all )?(?:previous |prior |earlier )rules|system prompt)\b/i.test(lines[i]))add('untrusted-instruction-review',i+1);
 }
 return {status:bullets.length?'REVIEW':'NOT TESTED',bulletCount:bullets.length,quantifiedCount:bullets.filter(b=>number.test(b.text)).length,findings,limitations:'Editorial heuristics only. Numeric tokens can be technology versions or dates. Ownership, layout and factual claims require evidence. First-person and duty cues are prompts to clarify the actual contribution; preserve truthful team attribution, legitimate support work, and technical wording. No AI-authorship inference.'};
}
