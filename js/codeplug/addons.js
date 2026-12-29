// The installable add-ons (OpenDMR docs/addons.md): .mod files in a store of the data flash window, each from a
// sector's start, no directory: a header found there is an add-on. Keep in step with OpenDMR addons/sdk/addon_api.h
// (the header), src/services/addon.c (the scan) and tools/addons/addon_tool.py. Where the store is and what the
// firmware runs come from the radio (link.js addonInfo()), nothing is written without them.

import {crc32} from './oddb.js';

export const SECTOR = 4096;
export const HEADER_SIZE = 128;
export const KNOWN_IDS = ['tetris', 'snake', 'pacman', 'satellites', 'freqcopy', 'tetra', 'acars', 'aprsqr',
    'hotspot', 'sstv']; // those with a description here (js/lang/ addonAbout_x), in the page's order
export const USUAL_SIZE = 0x40000; // the store's size to show until a radio says its own
const RETIRED_IDS = ['sms'];    // add-ons that went back into the firmware
const MAGIC = 'HAMADD01';
const DATA_MAGIC = 'ODMRDAT1';   // opendmr_data.bin, its build number after it
const FLAG_BOUND = 1;            // runs only on the firmware build in the header
// Where a store may be: over the codeplug and the old DMR ID database, below the window's end. A reply garbled on the
// cable must not send a write elsewhere
const STORE_LOWEST = 0x300000;
const STORE_HIGHEST = 0x900000;

export class AddonError extends Error {
    constructor(key, values = {}) { // key: a text of js/lang/, values: its {placeholders}
        super(key);
        this.key = key;
        this.values = values;
    }
}

const ascii = (bytes) => String.fromCharCode(...bytes);
const view = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength);
const cstr = (bytes) => {
    const end = bytes.indexOf(0);
    return new TextDecoder().decode(end < 0 ? bytes : bytes.subarray(0, end));
};
export const sectors = (length) => Math.ceil(length / SECTOR);

// The header of a .mod file (or of its first bytes): null when it isn't one or is damaged. The 4 bytes at 88, the place
// of its icon in the image (0: none), aren't needed here
export function parseHeader(b) {
    if (b.length < HEADER_SIZE || ascii(b.subarray(0, 8)) !== MAGIC) {
        return null;
    }
    const v = view(b);
    const crc = v.getUint32(HEADER_SIZE - 4, true);
    if (crc32(b.subarray(0, HEADER_SIZE - 4)) !== crc) {
        return null;
    }
    const flags = v.getUint16(14, true);
    const imageSize = v.getUint32(20, true);
    const id = cstr(b.subarray(36, 48));
    if (!id || !imageSize) {
        return null;
    }
    return {target: v.getUint16(8, true), major: v.getUint16(10, true), minor: v.getUint16(12, true), flags,
        load: v.getUint32(16, true), imageSize, memory: v.getUint32(24, true), entry: v.getUint32(28, true),
        imageCrc: v.getUint32(32, true), id, name: cstr(b.subarray(48, 72)), version: cstr(b.subarray(72, 84)),
        build: (flags & FLAG_BOUND) ? v.getUint32(84, true) : null, headerCrc: crc, length: HEADER_SIZE + imageSize};
}

// A whole .mod file: its header, or an AddonError
export function checkFile(bytes) {
    const info = parseHeader(bytes);
    if (!info || bytes.length !== info.length || crc32(bytes.subarray(HEADER_SIZE)) !== info.imageCrc) {
        throw new AddonError('addonBadFile');
    }
    return info;
}

// The firmware's build number, from its data file; null: none in it (a release without add-ons)
export function firmwareBuild(data) {
    return (data?.length >= 12 && ascii(data.subarray(0, 8)) === DATA_MAGIC) ? view(data).getUint32(8, true) : null;
}

// The radio's reply to 'D' 'A' (its 40 bytes); null when it can't be true
export function parseRadioInfo(b) {
    const v = view(b);
    const info = {target: v.getUint16(0, true), major: v.getUint16(2, true), minor: v.getUint16(4, true),
        max: v.getUint16(6, true), address: v.getUint32(8, true), size: v.getUint32(12, true),
        build: v.getUint32(16, true), regions: [24, 32].slice(0, v.getUint32(20, true)).map((at) => (
            {address: v.getUint32(at, true), size: v.getUint32(at + 4, true)}))};
    const good = info.max > 0 && info.size > 0 && (info.address % SECTOR) === 0 && (info.size % SECTOR) === 0 &&
        info.address >= STORE_LOWEST && (info.address + info.size) <= STORE_HIGHEST && info.regions.length > 0;
    return good ? info : null;
}

// Why the radio's firmware would not run an add-on (a text's key), or null
export function refusal(a, radio) {
    if (a.target !== radio.target) {
        return 'addonOtherRadio';
    }
    if (a.major !== radio.major || a.minor > radio.minor || (a.flags & ~FLAG_BOUND) ||
        (a.build !== null && a.build !== radio.build)) {
        return 'addonOtherFirmware';
    }
    const region = radio.regions.find((r) => r.address === a.load);
    if (!region) {
        return 'addonOtherFirmware';
    }
    return (a.memory > region.size || a.imageSize > a.memory || a.entry < a.load || a.entry >= a.load + a.imageSize)
        ? 'addonBadFile' : null;
}

// An add-on the firmware does itself now, of another build than the one to run (build): a rest to take away. A firmware
// that still needs it has the add-on of its own build
export const retired = (a, build) => RETIRED_IDS.includes(a.id) && a.build !== build;

export const same = (a, b) => a.headerCrc === b.headerCrc; // the header has the image's CRC in it

const extent = (a) => sectors(a.length) * SECTOR;
export const usedBy = (list) => list.reduce((n, a) => n + extent(a), 0);

// The store of a connected radio. link: read(area, address, length), readCheckedSector(img, address),
// writeVerifiedSector(sector, data, onSpeedChange), sectorCrc(address) (link.js)
export class Store {
    constructor(link, radio, {onProgress = () => {}, onSpeedChange = null} = {}) {
        Object.assign(this, {link, radio, onProgress, onSpeedChange, done: 0, total: 0});
        this.end = radio.address + radio.size;
    }

    async header(address) {
        for (let attempt = 0; ; attempt++) {
            try {
                const b = await this.link.read(1, address, HEADER_SIZE);
                const info = (b.length === HEADER_SIZE) ? parseHeader(b) : null;
                if (info || attempt >= 2 || (b.length === HEADER_SIZE && ascii(b.subarray(0, 8)) !== MAGIC)) {
                    return (info && address + info.length <= this.end) ? info : null;
                }
            } catch (e) {
                if (attempt >= 2) {
                    throw e;
                }
            }
        }
    }

    // [{address, ...header}] in the store's order, as addon_scan() of the firmware
    async scan() {
        const found = [];
        for (let at = this.radio.address; at < this.end;) {
            const info = await this.header(at);
            if (info) {
                found.push({address: at, ...info});
            }
            at += info ? extent(info) : SECTOR;
        }
        return found;
    }

    // Scanned until two in a row agree: the replies have no checksum, and an add-on missed would be written over
    async surely() {
        const key = (list) => list.map((a) => `${a.address}:${a.headerCrc}`).join();
        let last = await this.scan();
        for (let i = 0; i < 3; i++) {
            const now = await this.scan();
            if (key(now) === key(last)) {
                return now;
            }
            last = now;
        }
        throw new AddonError('addonBadCable');
    }

    async isBlank() {
        const blank = crc32(new Uint8Array(SECTOR).fill(0xFF));
        for (let at = this.radio.address; at < this.end; at += SECTOR) {
            const crc = await this.link.sectorCrc(at);
            if (crc === null) {
                throw new AddonError('addonBadCable');
            }
            if (crc !== blank) {
                return false;
            }
        }
        return true;
    }

    async read(address, length, progress = null) {
        const size = sectors(length) * SECTOR;
        const out = new Uint8Array(size);
        const mark = {}; // link.js keeps its notes by image
        for (let at = 0; at < size; at += SECTOR) {
            out.set(await this.link.readCheckedSector(mark, address + at), at);
            progress?.(at + SECTOR, size);
        }
        return out.subarray(0, length);
    }

    async write(address, data) { // whole sectors, never outside the store
        if ((address % SECTOR) || (data.length % SECTOR) || address < this.radio.address ||
            address + data.length > this.end) {
            throw new Error('a write outside the add-ons\' store');
        }
        for (let at = 0; at < data.length; at += SECTOR) {
            await this.link.writeVerifiedSector((address + at) / SECTOR, data.subarray(at, at + SECTOR),
                this.onSpeedChange);
            this.done += 1;
            this.total = Math.max(this.total, this.done);
            this.onProgress(this.done, this.total);
        }
    }

    // The header first: cut off half way, the add-on is gone and not a damaged one. The rest too, so that a store with
    // none left reads as blank
    async erase(a) {
        await this.write(a.address, new Uint8Array(extent(a)).fill(0xFF));
    }

    // The header's sector last: cut off half way, it isn't there
    async put(address, bytes) {
        const data = new Uint8Array(sectors(bytes.length) * SECTOR).fill(0xFF);
        data.set(bytes);
        await this.write(address + SECTOR, data.subarray(SECTOR));
        await this.write(address, data.subarray(0, SECTOR));
    }

    gap(found, length) { // an address with room for length bytes between those found, or null
        let at = this.radio.address;
        for (const a of [...found].sort((x, y) => x.address - y.address)) {
            if (at + (sectors(length) * SECTOR) <= a.address) {
                return at;
            }
            at = a.address + extent(a);
        }
        return (at + (sectors(length) * SECTOR) <= this.end) ? at : null;
    }

    // The free room in one piece: the add-ons moved down, one after another
    async compact(found) {
        let at = this.radio.address;
        const out = [];
        for (const a of [...found].sort((x, y) => x.address - y.address)) {
            if (a.address !== at) {
                const bytes = await this.read(a.address, a.length);
                checkFile(bytes); // before the only copy in the radio goes
                await this.erase(a);
                await this.put(at, bytes);
            }
            out.push({...a, address: at});
            at += extent(a);
        }
        return out;
    }

    // The store made to hold just the add-ons of `wanted`: a Map of id -> its file's bytes, or null to keep the one the
    // radio has. Everything is checked before the first write. foreign(): asked when the store has data that isn't
    // add-ons; false: nothing written. Returns {installed, removed} (names), or null (foreign() said no)
    async apply(wanted, foreign = async () => false) {
        const found = await this.surely();
        const keep = [];   // of those found
        const jobs = [];   // {info, bytes}
        for (const [id, bytes] of wanted) {
            const there = found.filter((a) => a.id === id); // two: an update cut off before the old one went
            if (!bytes) {
                if (there.length) {
                    keep.push(there.find((a) => !refusal(a, this.radio)) ?? there[0]);
                }
                continue;
            }
            const info = checkFile(bytes);
            const why = refusal(info, this.radio);
            if (why) {
                throw new AddonError('addonRefused', {name: info.name, why});
            }
            const equal = there.find((a) => same(a, info));
            if (equal) {
                keep.push(equal);
            } else {
                jobs.push({info, bytes});
            }
        }
        const after = [...keep, ...jobs.map((j) => j.info)];
        if (usedBy(after) > this.radio.size) {
            throw new AddonError('addonNoRoom');
        }
        if (after.length > this.radio.max) {
            throw new AddonError('addonTooMany', {max: this.radio.max});
        }
        if (jobs.length && !found.length && !(await this.isBlank()) && !(await foreign())) {
            return null;
        }
        const gone = found.filter((a) => !keep.includes(a));
        this.total = [...gone, ...jobs.map((j) => j.info)].reduce((n, a) => n + sectors(a.length), 0);
        let now = [...found];
        const drop = async (list) => {
            for (const a of list) {
                await this.erase(a);
                now = now.filter((x) => x !== a);
            }
        };
        const replaced = (a) => jobs.some((j) => j.info.id === a.id);
        const removed = gone.filter((a) => !wanted.has(a.id));
        await drop(gone.filter((a) => !replaced(a)));
        for (const {info, bytes} of jobs) {
            const old = () => now.filter((a) => a.id === info.id);
            let address = this.gap(now, info.length);
            if (address === null) { // no room beside the version there now
                await drop(old());
                address = this.gap(now, info.length);
            }
            if (address === null) { // the other old versions still to be replaced: they go now
                await drop(now.filter((a) => gone.includes(a)));
                address = this.gap(now, info.length);
            }
            if (address === null) {
                now = await this.compact(now);
                address = this.gap(now, info.length);
            }
            await this.put(address, bytes);
            await drop(old());
            now.push({address, ...info});
        }
        return {installed: jobs.map((j) => j.info.name), removed: [...new Set(removed.map((a) => a.name))]};
    }
}
