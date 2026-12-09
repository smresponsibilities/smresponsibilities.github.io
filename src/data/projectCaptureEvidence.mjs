// Single source of truth for approved byte-exact project captures.
export const freshCaptures = {
  "ClickHouse Data Ingestion Tool": {
    "file": "006-clickhouse-import.png",
    "alt": "Actual ClickHouse CSV import workflow",
    "caption": "Local application · import setup, no database connection",
    "slug": "clickhouse-ingestion"
  },
  "JobScraper Hourly": {
    "file": "008-jobscraper-catalogue.png",
    "alt": "JobScraper public jobs catalogue",
    "caption": "Local application · public catalogue data",
    "slug": "jobscraper-hourly"
  },
  "Postie": {
    "file": "010-postie-response.png",
    "alt": "Postie HTTP GET and JSON response",
    "caption": "Local application · HTTP GET to test endpoint",
    "slug": "postie"
  },
  "Python Game Arcade": {
    "file": "012-gamehub-hangman.png",
    "alt": "Gamehub Hangman gameplay in progress",
    "caption": "Browser arcade · live local gameplay",
    "slug": "python-game-arcade"
  },
  "Terminal Wordle": {
    "file": "014-wordle-wasm.png",
    "alt": "Wordle C WebAssembly simulator with two guesses",
    "caption": "C/Wasm browser simulator · test word and guesses",
    "slug": "wordle"
  }
};
export function projectCapture(slug) {
  const capture = Object.values(freshCaptures).find(entry => entry.slug === slug);
  return capture ? {...capture, src: '/projects/card-visuals/'+capture.file, width:2560, height:1700} : undefined;
}
