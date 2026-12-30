// fetchLatest(): the published package whole and as listed, or a LatestError saying why; what the network gives is played
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fetchLatest, LatestError} from '../../../js/radio/latest.js';
import {setRelease} from '../../../js/radio/assets.js';

const BASE = 'https://test.invalid/publicado/';
const sha = (b) => createHash('sha256').update(b).digest('hex');
const files = {'opendmr.bin': new Uint8Array(5000).fill(1), 'opendmr_data.bin': new Uint8Array(300).fill(2),
    'tools/debug/updater/updater.bin': new Uint8Array(8), 'tools/backup/dumper/dumper.bin': new Uint8Array(9),
    'addons/tetris.mod': new Uint8Array(10), 'idiomas/es.json': new TextEncoder().encode('{}'),
    'licencias/p25.txt': new Uint8Array(3)};
const list = () => ({formato: 1, version: 'paquete-12', carpeta: 'paquete-12', commit: 'x',
    archivos: Object.entries(files).map(([ruta, b]) => ({ruta, bytes: b.length, sha256: sha(b)}))});
let asked = [];

function play(index, change = {}) {
    asked = [];
    globalThis.fetch = async (url) => {
        const path = url.slice(BASE.length);
        asked.push(path);
        const body = path === 'paquete.json' ? new TextEncoder().encode(typeof index === 'string' ? index : JSON.stringify(index))
            : change[path] !== undefined ? change[path] : files[path.replace('paquete-12/', '')];
        return body ? new Response(body) : new Response('', {status: 404});
    };
}
const why = async (want) => assert.rejects(fetchLatest(() => {}, BASE), (e) => e instanceof LatestError && e.why === want);

play(list());
const steps = [];
const got = await fetchLatest((done, total) => steps.push([done, total]), BASE);
assert.equal(got.length, 7);
assert.deepEqual(steps.at(-1), [5332, 5332]);
const release = await setRelease(got);
assert.equal(release.name, 'paquete-12');
assert.equal(release.addons.length, 1);
assert.deepEqual(release.languages.map((l) => l.file), ['es.json']);

play(list(), {'paquete-12/opendmr.bin': new Uint8Array(5000).fill(3)}); // same length, other bytes
await why('latestBad');
play(list(), {'paquete-12/opendmr.bin': new Uint8Array(4000).fill(1)}); // cut short
await why('latestBad');
play(list(), {'paquete-12/opendmr.bin': null});
await why('latestNone');
play('<html>');
await why('latestBad');
for (const change of [{formato: 2}, {carpeta: '../x'}, {archivos: []},
    ...['../a', 'a/../b', '/a', 'https://x.invalid/a', 'a//b'].map((ruta) => ({archivos: [{ruta, bytes: 1, sha256: '0'.repeat(64)}]})),
    {archivos: [{ruta: 'a', bytes: 1 << 30, sha256: '0'.repeat(64)}]}]) {
    play({...list(), ...change});
    await why('latestBad');
    assert.deepEqual(asked, ['paquete.json']); // nothing of it is fetched
}
globalThis.fetch = async () => {
    throw new TypeError('Failed to fetch');
};
await why('latestOffline');
console.log('ok');
