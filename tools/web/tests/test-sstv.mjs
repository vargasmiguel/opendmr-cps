// The SSTV images in the radio's flash (js/codeplug/sstv.js): every mode to records and back, the image to send never
// over the add-ons' store, the received ones found as the radio does
import assert from 'node:assert/strict';
import * as SSTV from '../../../js/codeplug/sstv.js';
import {STORE} from './sim-addon-radio.mjs';

const START = 0x300000;
const names = SSTV.SEND_MODES.map((m) => m.name);
assert.deepEqual(SSTV.MODES.map((m) => m.name).filter((n) => !names.includes(n)), ['PD290']);

// a smooth picture comes back nearly the same (the colour modes halve some columns and lines)
for (const m of SSTV.SEND_MODES) {
    const rgba = new Uint8ClampedArray(m.cols * m.lines * 4);
    for (let i = 0; i < m.cols * m.lines; i++) {
        const x = i % m.cols / m.cols;
        const y = Math.floor(i / m.cols) / m.lines;
        rgba.set([40 + 170 * x, 40 + 170 * y, 200 - 150 * x, 255], i * 4);
    }
    const slot = SSTV.buildSlot(m, SSTV.encode(m, rgba), 1000);
    assert.ok(SSTV.SLOT_TX + slot.length <= STORE, `${m.name}: clear of the add-ons`);
    const head = SSTV.parseHead(slot.subarray(0, SSTV.SECTOR));
    assert.equal(head.mode, m);
    assert.equal(head.written, SSTV.frames(m));
    assert.equal(head.end, SSTV.END_COMPLETE);
    const back = SSTV.decode(m, slot.subarray(SSTV.dataAt(0)), head.have);
    assert.ok(back.every((v, i) => Math.abs(v - rgba[i]) <= 6), `${m.name}: the picture back`);
}
const pd290 = SSTV.MODES.find((m) => m.name === 'PD290');
assert.throws(() => SSTV.buildSlot(pd290, new Uint8Array(0), 0), /too long/);

// the flash: two received, a false start, one cut short by the add-ons' store, and the image to send
const flash = new Uint8Array(0x500000).fill(0xFF);
const robot = SSTV.MODES[0];
function put(at, number, frames = SSTV.frames(robot)) {
    const slot = SSTV.buildSlot(robot, new Uint8Array(SSTV.frames(robot) * SSTV.recordBytes(robot)), 5);
    new DataView(slot.buffer).setUint32(28, number, true);
    slot.fill(0xFF, 256 + frames, 256 + SSTV.frames(robot));
    flash.set(slot, at);
}
const size = SSTV.slotBytes(robot);
put(START, 3);
put(START + size, 4);
put(START + 3 * size, 9, 5);
put(STORE - SSTV.SECTOR, 10);
const find = () => SSTV.findReceived(async (at) => flash.subarray(at, at + 4),
    async (at) => flash.slice(at, at + SSTV.SECTOR));
assert.deepEqual((await find()).map((x) => [x.base, x.head.number]), [[START + size, 4], [START, 3]]);

// one where the image to send goes: told before it is lost
put(SSTV.SLOT_TX + SSTV.SECTOR, 11);
const found = await find();
assert.deepEqual(SSTV.inTheWay(found, robot).map((x) => x.head.number), [11]);
console.log(`sstv: ${names.length} modes, the store's limits and the received images passed`);
