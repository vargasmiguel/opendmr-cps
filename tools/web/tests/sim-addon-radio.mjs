// A simulated radio for the add-ons' tests: a serial port (Web Serial's readable / writable / open / close) that
// answers the cable requests link.js makes, over a data flash window. No imports from Node: a browser page can use it.

import {crc32} from '../../../js/codeplug/oddb.js';

export const STORE = 0x4BF000;
export const STORE_SIZE = 0x40000;
export const REGIONS = [{address: 0x44400, size: 0x12B24}, {address: 0x3F400, size: 0x5000}];
const SECTOR = 4096;

export function le(...fields) { // [size, value] ...
    const out = [];
    for (const [size, value] of fields) {
        for (let i = 0; i < size; i++) {
            out.push(Math.floor(value / 2 ** (8 * i)) & 0xFF);
        }
    }
    return out;
}

// A .mod file: length bytes of image; build: bound to that firmware build
export function makeMod(id, {name = id, version = '1.0', length = 3000, build = null, target = 1, api = [1, 1],
    load = REGIONS[0].address, memory = null, flags = null, seed = 1, icon = 0} = {}) {
    const image = new Uint8Array(length).map((_, i) => (i * 31 + seed) & 0xFF);
    const text = (s, n) => [...new TextEncoder().encode(s), ...new Array(n).fill(0)].slice(0, n);
    const head = [...text('HAMADD01', 8), ...le([2, target], [2, api[0]], [2, api[1]], [2, flags ?? (build === null ? 0 : 1)],
        [4, load], [4, length], [4, memory ?? length + 100], [4, load], [4, crc32(image)]), ...text(id, 12),
    ...text(name, 24), ...text(version, 12), ...le([4, build ?? 0], [4, icon]), ...new Array(32).fill(0)];
    const file = new Uint8Array(128 + length);
    file.set([...head, ...le([4, crc32(Uint8Array.from(head))])]);
    file.set(image, 128);
    return file;
}

export class SimRadio {
    // addons: it has 'D' 'A'; cutAfter: the cable goes after so many sectors written; garble(request, reply): a reply
    // changed on the cable
    constructor({addons = true, build = 7, max = 16, storeSize = STORE_SIZE, garble = (q, r) => r, cutAfter = Infinity} = {}) {
        Object.assign(this, {addons, build, max, storeSize, garble, cutAfter});
        this.flash = new Uint8Array(0x900000).fill(0xFF);
        this.written = []; // addresses of the sectors written, in order
        this.sector = null;
        this.pending = [];
        this.isOpen = false;
    }

    async open() {
        this.isOpen = true;
        this.pending = [];
        this.readable = new ReadableStream({start: (c) => {
            this.out = c;
        }});
        this.writable = new WritableStream({write: (chunk) => this.take(chunk)});
    }

    async close() {
        this.isOpen = false;
        this.readable = null;
    }

    getInfo() {
        return {};
    }

    take(chunk) {
        this.pending.push(...chunk);
        const reply = this.answer(this.pending);
        if (reply) {
            this.pending = [];
            const sent = this.garble([...chunk], Uint8Array.from(reply));
            if (sent) {
                this.out.enqueue(sent);
            }
        }
    }

    answer(q) {
        const u32 = (at) => ((q[at] << 24) | (q[at + 1] << 16) | (q[at + 2] << 8) | q[at + 3]) >>> 0;
        const kind = String.fromCharCode(q[0], q[1]);
        if (this.written.length >= this.cutAfter) {
            return null; // unplugged
        }
        if (q[0] === 0x52) {
            const n = (q[6] << 8) | q[7];
            if (q[1] === 9) {
                const info = new Uint8Array(44);
                info[4] = 11;
                info.set(new TextEncoder().encode('sim1234'), 8);
                info.set(new TextEncoder().encode('20261229190000'), 24);
                return [0x52, 0, info.length, ...info];
            }
            return q[1] === 1 ? [0x52, n >> 8, n & 0xFF, ...this.flash.subarray(u32(2), u32(2) + n)] : [0x2D];
        }
        if (kind === 'DK') {
            const c = crc32(this.flash.subarray(u32(2), u32(2) + SECTOR));
            return [0x44, 0x4B, c >>> 24, (c >>> 16) & 0xFF, (c >>> 8) & 0xFF, c & 0xFF];
        }
        if (kind === 'DA' && this.addons) {
            return [0x44, 0x41, ...le([2, 1], [2, 1], [2, 1], [2, this.max], [4, STORE], [4, this.storeSize],
                [4, this.build], [4, REGIONS.length], ...REGIONS.flatMap((r) => [[4, r.address], [4, r.size]]))];
        }
        if (q[0] === 0x58) {
            if (q[1] === 1) {
                const at = ((q[2] << 16) | (q[3] << 8) | q[4]) * SECTOR;
                this.sector = {at, data: this.flash.slice(at, at + SECTOR)};
            } else if (q[1] === 2) {
                this.sector.data.set(q.slice(8), u32(2) - this.sector.at);
            } else {
                this.flash.set(this.sector.data, this.sector.at);
                this.written.push(this.sector.at);
            }
            return [0x58, q[1]];
        }
        if (kind === 'DZ') {
            return [0x44, 0x5A, 0, 0, 0]; // does not pack small enough: read as it is
        }
        return [0x2D]; // 'D' 'S', 'C' ...: as a radio that refuses them, at 115200
    }
}
