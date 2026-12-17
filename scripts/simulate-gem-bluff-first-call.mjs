import { call, newMatch, randomRow, setRow } from '../public/candy-elimination-game/engine.mjs';

const trials = 100_000;
let seed = 20261217;
const rng = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2 ** 32);

for (const balanced of [true, false]) {
  let hits = 0;
  let removed = 0;
  let wholeTower = 0;
  for (let trial = 0; trial < trials; trial++) {
    const match = newMatch({ length: 15, colors: 5, balanced });
    setRow(match, 0, randomRow(match.options, rng));
    setRow(match, 1, randomRow(match.options, rng));
    const count = call(match, 0, 0);
    hits += Number(count > 0);
    removed += count;
    wholeTower += Number(count === 15);
  }
  console.log(JSON.stringify({
    mode: balanced ? 'balanced' : 'free', trials, hitRate: hits / trials,
    meanGemsRemoved: removed / trials, wholeTowerRate: wholeTower / trials,
  }));
}
