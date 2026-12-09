import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const decode = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const logos = {"Productivity Caller":"catcaller.png","Chaincode":"chaincode.svg","Clickless":"clickless.svg","Flight Sun Tracker":"flight-sun.svg","Postie":"postie.png","JobScraper Hourly":"jobscraper.png","TaskFlow & Daily Quotes":"taskflow.jpg","SM'S DEX":null};
export const projectLogo = name => name === "SM'S DEX" ? '/favicon-sm-complete.svg' : logos[name] ? '/projects/card-logos/'+logos[name] : null;
let cache;
export const getProjectVisuals = () => cache ??= buildProjectVisuals();
export function buildProjectVisuals(root = process.cwd()) {
  const cards = {}, images = new Map();
  for (let group = 1; group <= 7; group++) {
    const html = readFileSync(join(root, 'docs/project-card-review', 'original-'+group+'.html'), 'utf8');
    const assets = JSON.parse(html.match(/const assets=(\{.*?\});document/s)[1]);
    for (const [article] of html.matchAll(/<article\b.*?<\/article>/gs)) {
      const name = decode(article.match(/<h3>(.*?)<\/h3>/)[1]);
      const number = article.match(/PROJECT<strong>(\d+)<\/strong>/)[1];
      let art = article.match(/<figure class="dex-preview">.*?<\/figure>/s)[0];
      art = art.replace(/data-asset="([^"]+)"/g, (_, key) => {
        if (key === 'logo') return 'src="'+(projectLogo(name) || '/favicon-sm-complete.svg')+'"';
        const data = assets[key];
        const match = data.match(/^data:image\/([^;]+);(base64|charset=utf-8),(.*)$/s);
        if (!match) throw new Error('Unsupported review asset: '+key);
        const ext = ({jpeg:'jpg','svg+xml':'svg'})[match[1]] || match[1];
        const file = key+'.'+ext;
        images.set(file, match[2] === 'base64' ? Buffer.from(match[3],'base64') : Buffer.from(decodeURIComponent(match[3])));
        return 'src="/projects/card-visuals/'+file+'" loading="lazy" decoding="async"';
      });
      art = art.replace(/<div class="evidence-frame" data-evidence="([^"]*)"><\/div>/g, (_, raw) => {
        const evidence = JSON.parse(decode(raw));
        let markup = evidence.markup;
        if (name === 'TaskFlow & Daily Quotes') {
          markup = '<div inert>'+markup+'</div><blockquote style="margin:12px;padding:12px;background:#fff;color:#333;font:13px Arial">“Be yourself, everyone else is already taken.”<br><small>Oscar Wilde · project quote collection</small></blockquote>';
        }
        return '<div class="evidence-frame"><template shadowrootmode="open"><style>'+evidence.css+'\n:host{display:block;overflow:hidden}*{box-sizing:border-box}input,textarea{max-width:100%}</style>'+markup+'</template></div>';
      });
      if (name === 'QuizDeck') art = '<figure class="dex-preview"><div class="quiz-sample"><strong>Quiz App</strong><small>Score: <span class="quiz-score">0</span> · Example question</small><p>Which protocol supports bidirectional communication?</p><div class="quiz-options"><button type="button" data-answer="false">HTTP</button><button type="button" data-answer="true">WebSocket</button><button type="button" data-answer="false">FTP</button><button type="button" data-answer="false">SMTP</button></div><p class="quiz-result" aria-live="polite">Choose an answer</p><button type="button" class="quiz-reset" hidden>Try again</button></div><figcaption>Source-derived interface · illustrative question</figcaption></figure>';
      if (!projectLogo(name)) art = art.replace(/<img src="\/favicon-sm-complete.svg" alt="" width="20" height="20">/g,'');
      if (cards[name]) throw new Error('Duplicate card '+name);
      cards[name] = {number,art};
    }
  }
  if (Object.keys(cards).length !== 15) throw new Error('Expected 15 project cards');
  return {cards,images};
}
export function writeProjectVisuals(root = process.cwd()) {
  const {cards,images} = buildProjectVisuals(root);
  const dir = join(root,'public/projects/card-visuals');
  mkdirSync(dir,{recursive:true});
  for (const [name,bytes] of images) writeFileSync(join(dir,name),bytes);
  return cards;
}
