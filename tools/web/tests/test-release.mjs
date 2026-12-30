// setRelease() takes the OpenDMR and the Peperina release folder: firmware named opendmr.bin or peperina.bin, its
// data file opendmr_data.bin or peperina_data.bin, and VERSION.txt with either "OpenDMR <version>" or
// "Peperina <version>".
//   node tools/web/tests/test-release.mjs
import assert from 'node:assert/strict';
import {setRelease, ReleaseMissing} from '../../../js/radio/assets.js';

const tools = (dir) => [
    {path: `${dir}/tools/debug/updater/updater.bin`, data: new Uint8Array(10)},
    {path: `${dir}/tools/backup/dumper/dumper.bin`, data: new Uint8Array(10)},
];
const version = (dir, text) => [{path: `${dir}/VERSION.txt`, data: new TextEncoder().encode(text)}];
const firmware = (path, size = 4096) => [{path, data: new Uint8Array(size)}];
const dataFile = (path, size = 8192) => [{path, data: new Uint8Array(size).fill(0x5A)}];

// Peperina release: peperina.bin and peperina_data.bin
let release = await setRelease([
    ...firmware('peperina-0.13-r1-20261225/peperina.bin'),
    ...dataFile('peperina-0.13-r1-20261225/peperina_data.bin'),
    ...tools('peperina-0.13-r1-20261225'),
    ...version('peperina-0.13-r1-20261225', 'Peperina 0.13 r1\nBase: origin/develop (8775d69)\n'),
]);
assert.equal(release.firmwareName, 'peperina.bin');
assert.equal(release.dataName, 'peperina_data.bin');
assert.equal(release.version, '0.13');
assert.equal(release.name, 'peperina-0.13-r1-20261225');
assert.equal(release.files.firmware.length, 4096);
assert.equal(release.files.data.length, 8192);
assert.equal(release.files.data[0], 0x5A);

// OpenDMR release: opendmr.bin and opendmr_data.bin
release = await setRelease([
    ...firmware('OpenDMR-0.13.1/opendmr.bin'),
    ...dataFile('OpenDMR-0.13.1/opendmr_data.bin', 16384),
    ...tools('OpenDMR-0.13.1'),
    ...version('OpenDMR-0.13.1', 'OpenDMR 0.13.1\n'),
]);
assert.equal(release.firmwareName, 'opendmr.bin');
assert.equal(release.dataName, 'opendmr_data.bin');
assert.equal(release.version, '0.13.1');
assert.equal(release.name, 'OpenDMR-0.13.1');
assert.equal(release.files.data.length, 16384);

// An older OpenDMR release without a data file still works
release = await setRelease([
    ...firmware('OpenDMR-0.12.7/opendmr.bin'),
    ...tools('OpenDMR-0.12.7'),
    ...version('OpenDMR-0.12.7', 'OpenDMR v0.12.7\n'),
]);
assert.equal(release.firmwareName, 'opendmr.bin');
assert.equal(release.dataName, null);
assert.equal(release.version, '0.12.7');
assert.equal(release.files.data, null);

// A folder one level above the release
release = await setRelease([
    ...firmware('zips/peperina-0.12.5/peperina.bin'),
    ...tools('zips/peperina-0.12.5'),
    ...version('zips/peperina-0.12.5', 'Peperina 0.12.5\n'),
]);
assert.equal(release.name, 'peperina-0.12.5');
assert.equal((await setRelease([...firmware('p/opendmr.bin'), ...tools('p'),
    ...version('p', 'Pascal complementos-1234567\n')])).version, 'complementos-1234567');
assert.equal(release.firmwareName, 'peperina.bin');

// A folder without firmware: the message names both accepted names
let missing = null;
try {
    await setRelease([...tools('peperina-0.13-r1-20261225'),
        ...version('peperina-0.13-r1-20261225', 'Peperina 0.13 r1\n')]);
} catch (e) {
    missing = e;
}
assert.ok(missing instanceof ReleaseMissing);
assert.match(missing.message, /opendmr\.bin/);
assert.match(missing.message, /peperina\.bin/);

console.log('test-release: ok');
