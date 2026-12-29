// The installable add-ons (js/codeplug/addons.js, link.js addonInfo()) on a simulated radio: the .mod files, what a
// radio takes, the store read, installed, updated, removed, moved together, and cables that lie or go away.
//   node tools/web/tests/test-addons.mjs
import assert from 'node:assert/strict';
import {SimRadio, STORE, STORE_SIZE, REGIONS, makeMod} from './sim-addon-radio.mjs';
import {checkFile, firmwareBuild, parseHeader, refusal, retired, sectors, Store} from '../../../js/codeplug/addons.js';
import {setRelease} from '../../../js/radio/assets.js';

globalThis.localStorage = {getItem: () => null, setItem: () => {}};
const {RadioLink} = await import('../../../js/radio/link.js');

async function connect(sim) {
    const link = new RadioLink();
    Object.defineProperty(globalThis, 'navigator', {configurable: true,
        value: {serial: {requestPort: async () => sim}}});
    await link.open();
    return link;
}
async function radio(options) {
    const sim = new SimRadio(options);
    const link = await connect(sim);
    return {sim, link, store: new Store(link, await link.addonInfo())};
}
const wanted = (...files) => new Map(files.map((f) => [parseHeader(f).id, f]));
const ids = (list) => list.map((a) => a.id);
const at = (n) => STORE + (n * 4096);
// nothing outside the store was written, and the whole add-ons in it are as their files
async function holds(sim, store, files) {
    assert.ok(sim.written.every((a) => a >= STORE && a < STORE + store.radio.size), 'only the store is written');
    const found = await store.scan();
    assert.deepEqual(ids(found).sort(), files.map((f) => parseHeader(f).id).sort());
    for (const f of files) {
        const a = found.find((x) => x.id === parseHeader(f).id);
        assert.deepEqual(sim.flash.slice(a.address, a.address + a.length), f, a.id);
    }
}

{ // files
    const file = makeMod('tetris', {name: 'Tetris', version: '1.2', build: 0xCAFE0001});
    const info = checkFile(file);
    assert.deepEqual([info.id, info.name, info.version, info.build, info.length], ['tetris', 'Tetris', '1.2', 0xCAFE0001, 3128]);
    for (const i of [0, 20, 100, 200, 3127]) {
        const damaged = file.slice();
        damaged[i] ^= 1;
        assert.throws(() => checkFile(damaged), {key: 'addonBadFile'}, `byte ${i}`);
    }
    assert.throws(() => checkFile(file.subarray(0, 3000)), {key: 'addonBadFile'});
    const data = new Uint8Array(100);
    data.set(new TextEncoder().encode('ODMRDAT1'));
    data[8] = 5;
    assert.equal(firmwareBuild(data), 5);
    assert.equal(firmwareBuild(new Uint8Array(100)), null);
    assert.equal(firmwareBuild(null), null);
}
{ // what a radio takes
    const {store} = await radio();
    const why = (o) => refusal(parseHeader(makeMod('x', o)), store.radio);
    assert.equal(why({}), null);
    assert.equal(why({build: 7}), null);
    assert.equal(why({load: REGIONS[1].address, length: 1000}), null, 'the second region');
    assert.equal(why({build: 8}), 'addonOtherFirmware');
    assert.equal(why({target: 2}), 'addonOtherRadio');
    assert.equal(why({api: [1, 2]}), 'addonOtherFirmware');
    assert.equal(why({api: [2, 0]}), 'addonOtherFirmware');
    assert.equal(why({flags: 2}), 'addonOtherFirmware', 'a flag not known');
    assert.equal(why({load: 0x44000}), 'addonOtherFirmware');
    assert.equal(why({memory: REGIONS[0].size + 1}), 'addonBadFile');
}
{ // the messages: a rest of a firmware before, unless the firmware is that one; an icon's place in the header
    const sms = makeMod('sms', {build: 7});
    assert.equal(retired(parseHeader(sms), 7), false, 'its own firmware needs it');
    assert.equal(retired(parseHeader(sms), 8), true);
    assert.equal(retired(parseHeader(makeMod('acars', {build: 7})), 8), false);
    const {sim, store} = await radio();
    const icon = makeMod('aaa', {icon: 1200});
    assert.equal(checkFile(icon).length, 3128);
    await store.apply(wanted(sms, icon));
    await store.apply(new Map([['aaa', null]]));
    await holds(sim, store, [icon]);
}
{ // 'D' 'A': a firmware without it; a reply garbled once is not believed; one garbled always is an error
    assert.equal(await (await connect(new SimRadio({addons: false}))).addonInfo(), null);
    let n = 0;
    const spoil = (when) => (q, r) => {
        if (q[0] === 0x44 && q[1] === 0x41 && when()) {
            r[2 + 9] ^= (++n & 0xFF); // the store's address
        }
        return r;
    };
    let first = true;
    const link = await connect(new SimRadio({garble: spoil(() => first && !(first = false))}));
    assert.equal((await link.addonInfo()).address, STORE);
    await assert.rejects((await connect(new SimRadio({garble: spoil(() => true)}))).addonInfo());
}
{ // install, nothing again, update, remove
    const {sim, store} = await radio();
    const a = makeMod('aaa', {length: 9000});
    const b = makeMod('bbb', {length: 100, seed: 3});
    assert.deepEqual(await store.apply(wanted(a, b)), {installed: ['aaa', 'bbb'], removed: []});
    await holds(sim, store, [a, b]);
    sim.written = [];
    await store.apply(wanted(a, b));
    assert.equal(sim.written.length, 0, 'the same ones are not written again');
    const a2 = makeMod('aaa', {length: 5000, version: '2.0', seed: 9});
    await store.apply(new Map([['aaa', a2], ['bbb', null]]));
    assert.ok(sim.written.indexOf(at(0)) > sim.written.indexOf(at(4)), 'the old version goes after the new one is in');
    await holds(sim, store, [a2, b]);
    assert.deepEqual(await store.apply(new Map([['aaa', null]])), {installed: [], removed: ['bbb']});
    await store.apply(new Map());
    assert.equal(await store.isBlank(), true, 'none left: blank');
}
{ // full: an update over the old one, then the free room in pieces put together
    const {sim, store} = await radio({storeSize: 10 * 4096});
    const of = (id, n, o = {}) => makeMod(id, {length: (n * 4096) - 128, ...o});
    const [a, b, c, d] = [of('a', 3), of('b', 2), of('c', 3), of('d', 2)];
    await store.apply(wanted(a, b, c, d));
    const c2 = of('c', 3, {seed: 5});
    await store.apply(new Map([['a', null], ['b', null], ['c', c2], ['d', null]]));
    await holds(sim, store, [a, b, c2, d]);
    const e = of('e', 5);
    await store.apply(new Map([['b', null], ['d', null], ['e', e]])); // a and c go: 3 + 3 sectors apart
    await holds(sim, store, [b, d, e]);
    sim.written = [];
    await assert.rejects(store.apply(new Map([['b', null], ['d', null], ['e', null], ['f', of('f', 2)]])), {key: 'addonNoRoom'});
    const alien = of('g', 1, {target: 3});
    await assert.rejects(store.apply(wanted(alien)), {key: 'addonRefused'});
    assert.equal(sim.written.length, 0, 'checked before the first write');
}
{ // the firmware lists `max`
    const {store} = await radio({max: 2});
    await assert.rejects(store.apply(wanted(makeMod('a'), makeMod('b'), makeMod('c'))), {key: 'addonTooMany'});
}
{ // data of something else in the store
    const {sim, store} = await radio();
    sim.flash.fill(0x55, at(20), at(21));
    assert.equal(await store.apply(wanted(makeMod('a'))), null);
    assert.equal(sim.written.length, 0);
    await store.apply(wanted(makeMod('a')), async () => true);
    await holds(sim, store, [makeMod('a')]);
}
{ // the cable gone at any moment of an update: the other add-on is whole, and one more try leaves all in place
    const old = makeMod('a', {length: 9000});
    const other = makeMod('b', {length: 5000});
    const next = makeMod('a', {length: 9500, seed: 7});
    for (let cut = 1; cut <= 6; cut++) {
        const {sim, store} = await radio();
        await store.apply(wanted(old, other));
        sim.written = [];
        sim.cutAfter = cut;
        const link = store.link;
        const run = store.apply(new Map([['a', next], ['b', null]]));
        const gone = setInterval(() => { // the port goes away: the link does not try for ever
            if (sim.written.length >= cut) {
                link.port = null;
            }
        }, 1);
        await run.then(() => assert.equal(cut, 6), () => {});
        clearInterval(gone);
        sim.cutAfter = Infinity;
        sim.written = [];
        sim.sector = null;
        const again = await connect(sim);
        const store2 = new Store(again, await again.addonInfo());
        const found = await store2.scan();
        assert.ok(ids(found).includes('b'));
        assert.ok(ids(found).includes('a'), `cut after ${cut}: the old or the new one is there`);
        await store2.apply(new Map([['a', next], ['b', null]]));
        await holds(sim, store2, [next, other]);
    }
}
{ // a header garbled in one scan is not taken for free room
    let hits = 0;
    const {sim, store} = await radio({garble: (q, r) => {
        if (q[0] === 0x52 && q[1] === 1 && q[7] === 128 && r[3] === 0x48 && hits++ === 2) {
            r[3] ^= 1;
        }
        return r;
    }});
    const a = makeMod('a');
    await store.apply(wanted(a));
    hits = 2;
    await store.apply(new Map([['a', null], ['b', makeMod('b')]]));
    await holds(sim, store, [a, makeMod('b')]);
}
{ // the release folder: its own addons folder only
    const bin = (path, data = new Uint8Array(10)) => ({path, data});
    const r = await setRelease([bin('up/p/opendmr.bin'), bin('up/p/tools/debug/updater/updater.bin'),
        bin('up/p/tools/backup/dumper/dumper.bin'), bin('up/p/addons/a.mod', makeMod('a')), bin('up/p/addons/readme.txt'),
        bin('up/other/addons/b.mod', makeMod('b'))]);
    assert.deepEqual(r.addons.map((x) => x.file), ['a.mod']);
}
assert.equal(STORE_SIZE % 4096, 0);
assert.equal(sectors(4097), 2);
console.log('test-addons: ok');
process.exit(0); // the links' readers
