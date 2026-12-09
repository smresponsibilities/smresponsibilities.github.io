import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const decode = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const logos = {"Productivity Caller":"catcaller.png","Chaincode":"chaincode.svg","Clickless":"clickless.svg","Flight Sun Tracker":"flight-sun.svg","Postie":"postie.png","JobScraper Hourly":"jobscraper.png","TaskFlow & Daily Quotes":"taskflow.jpg","SM'S DEX":null};
export const projectLogo = name => name === "SM'S DEX" ? '/favicon-sm-complete.svg' : logos[name] ? '/projects/card-logos/'+logos[name] : null;
// Approved, byte-exact browser captures; archived review artwork stays intact.
const freshCaptures = {
  "ClickHouse Data Ingestion Tool": {
    "file": "006-clickhouse-import.png",
    "alt": "Actual ClickHouse CSV import workflow",
    "caption": "Local application · import setup, no database connection"
  },
  "JobScraper Hourly": {
    "file": "008-jobscraper-catalogue.png",
    "alt": "JobScraper public jobs catalogue",
    "caption": "Local application · public catalogue data"
  },
  "Postie": {
    "file": "010-postie-response.png",
    "alt": "Postie HTTP GET and JSON response",
    "caption": "Local application · HTTP GET to test endpoint"
  },
  "Python Game Arcade": {
    "file": "012-gamehub-hangman.png",
    "alt": "Gamehub Hangman gameplay in progress",
    "caption": "Browser arcade · live local gameplay"
  },
  "Terminal Wordle": {
    "file": "014-wordle-wasm.png",
    "alt": "Wordle C WebAssembly simulator with two guesses",
    "caption": "C/Wasm browser simulator · test word and guesses"
  }
};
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
        return '<div class="evidence-frame"><template shadowrootmode="open"><style>'+evidence.css+'\n:host{display:block;overflow:hidden}*{box-sizing:border-box}input,textarea{max-width:100%}</style>'+markup+'</template></div>';
      });
      if (name === 'TaskFlow & Daily Quotes') art = "<figure class=\"dex-preview\"><div class=\"frame task-canvas\"><div class=\"task-modal\"><h4>New Task</h4><form class=\"task-form\"><input aria-label=\"Task Name\" placeholder=\"Task Name\" required=\"\"/><textarea aria-label=\"Task Description\" placeholder=\"Task Description\" required=\"\"></textarea><label>Date:<input aria-label=\"Date\" required=\"\" type=\"date\"/></label><label>Time:<input aria-label=\"Time\" required=\"\" type=\"time\"/></label><div class=\"swatches\"><button aria-label=\"Color #fcf6bd\" aria-pressed=\"false\" style=\"background:#fcf6bd\" type=\"button\"></button><button aria-label=\"Color #9381ff\" aria-pressed=\"false\" style=\"background:#9381ff\" type=\"button\"></button><button aria-label=\"Color #ff9770\" aria-pressed=\"false\" style=\"background:#ff9770\" type=\"button\"></button><button aria-label=\"Color #fb6f92\" aria-pressed=\"false\" style=\"background:#fb6f92\" type=\"button\"></button><button aria-label=\"Color #84ffc9\" aria-pressed=\"false\" style=\"background:#84ffc9\" type=\"button\"></button><button aria-label=\"Color #ff6961\" aria-pressed=\"false\" style=\"background:#ff6961\" type=\"button\"></button><button aria-label=\"Color #fdf4f5\" aria-pressed=\"false\" style=\"background:#fdf4f5\" type=\"button\"></button><button aria-label=\"Color #d1d1d1\" aria-pressed=\"false\" style=\"background:#d1d1d1\" type=\"button\"></button></div><div class=\"task-actions\"><button type=\"reset\">Cancel</button><button type=\"submit\">Add Task</button></div><div aria-live=\"polite\" class=\"task-status\"></div></form></div><div class=\"quote-sample\"><strong>Quotes</strong><p>“The secret of getting ahead is getting started.”</p><small>Mark Twain · repository quote array</small></div></div><figcaption><img src=\"/projects/card-logos/taskflow.jpg\" alt=\"\" width=\"20\" height=\"20\">Original form fields, palette and quote text · locally rendered excerpt</figcaption></figure>";
      if (name === 'QuizDeck') art = '<figure class="dex-preview"><div class="quiz-sample"><strong>Quiz App</strong><small>Score: <span class="quiz-score">0</span> · Example question</small><p>Which protocol enables a persistent two-way connection?</p><div class="quiz-options"><button type="button" aria-pressed="false" data-answer="false">HTTP</button><button type="button" aria-pressed="false" data-answer="true">WebSocket</button><button type="button" aria-pressed="false" data-answer="false">SMTP</button><button type="button" aria-pressed="false" data-answer="false">DNS</button></div><p class="quiz-result" aria-live="polite">Choose an answer</p><button type="button" class="quiz-reset" hidden>Try again</button></div><figcaption>Source-derived interface · illustrative question</figcaption></figure>';
      if (!projectLogo(name)) art = art.replace(/<img src="\/favicon-sm-complete.svg" alt="" width="20" height="20">/g,'');
      if (name === 'Productivity Caller') {
        const home = 'catcaller-home-original.png';
        images.set(home, readFileSync(join(root, 'docs/project-card-review', home)));
        art = art.replace('src="/projects/card-visuals/v1b.png"', 'src="/projects/card-visuals/'+home+'"')
          .replace('Actual reminder creation form from December 2 QA', 'Actual CatCaller Today home screen, empty day, from December 2 QA');
      }
      const fresh = freshCaptures[name];
      if (fresh) {
        images.set(fresh.file, readFileSync(join(root, 'docs/project-card-review/fresh-captures', fresh.file)));
        const logo = projectLogo(name);
        art = '<figure class="dex-preview"><img src="/projects/card-visuals/'+fresh.file+'" alt="'+fresh.alt+'" loading="lazy" decoding="async"><figcaption>'+(logo ? '<img src="'+logo+'" alt="" width="20" height="20">' : '')+'<span>'+fresh.caption+'</span></figcaption></figure>';
      }
      // Link actual source images, not resampled card screenshots; the browser
      // can display the unchanged native-resolution file in a separate tab.
      art = art.replace(/<img\b[^>]*\bsrc="(\/projects\/card-visuals\/[^"]+)"[^>]*>/g, (img, src) =>
        '<a class="project-image-original" href="'+src+'" target="_blank" rel="noopener noreferrer" aria-label="Open original-resolution image: '+(img.match(/\balt="([^"]*)"/)?.[1] || name)+'">'+img+'</a>');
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
