import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const endpoint=process.env.POUR_DUEL_SOCKET||'';
assert.match(endpoint,/^wss:\/\/pour-duel-rooms\.[a-z0-9-]+\.workers\.dev$/,'Expected production Worker origin');
const path='public/water-pouring-game/index.html',html=readFileSync(path,'utf8');
const marker='name="pour-duel-socket" content=""';
assert.equal(html.split(marker).length,2,'Expected exactly one unconfigured production marker');
writeFileSync(path,html.replace(marker,'name="pour-duel-socket" content="'+endpoint+'"'));
console.log('Configured verified production WSS origin');
