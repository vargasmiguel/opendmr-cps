// The OpenDMR (or Peperina) release the flasher writes from: the folder of the unzipped OpenDMR-<version>.zip or
// peperina-<version>.zip, chosen by the user (as the Languages page does). Its firmware and the two programs the
// radio runs for it come from the same release, so they always go together (the firmware area, the protocol):
// opendmr.bin (OpenDMR) or peperina.bin (Peperina), tools/debug/updater/updater.bin (the update program) and
// tools/backup/dumper/dumper.bin (the flash reader of the chip bootloader). OpenDMR's make_release.py builds both
// programs from their source at every release. opendmr_data.bin (OpenDMR 0.13.1 and later; peperina_data.bin in the
// Peperina fork) is the firmware's data in the data flash (the codecs, the accented letters), written with the
// firmware: a release before it has none.

const FIRMWARE_NAMES = ['opendmr.bin', 'peperina.bin'];
const DATA_NAMES = ['opendmr_data.bin', 'peperina_data.bin'];

const FILES = {
    firmware: FIRMWARE_NAMES,
    data: DATA_NAMES,
    updater: 'tools/debug/updater/updater.bin',
    dumper: 'tools/backup/dumper/dumper.bin',
    version: 'VERSION.txt',
};
const ADDON = /(^|\/)addons\/([^/]+\.mod)$/i; // the installable add-ons beside the firmware (OpenDMR docs/addons.md)
const LANGUAGE = /(^|\/)idiomas\/([^/]+\.(?:json|bin))$/i; // the radio's menu languages

let release = null; // {name, version, firmwareName, dataName, files: {firmware, data (or null), updater, dumper}: Uint8Array,
                    //  addons and languages: [{file, bytes}], source: 'latest' or 'folder' (flasher.js)}

export class ReleaseMissing extends Error {}

// The files of the chosen folder (an <input webkitdirectory> FileList, or [{path, data}] in tests): the release, or an
// Error naming what is missing
export async function setRelease(fileList) {
    const found = {};
    let top = '';
    for (const file of Array.from(fileList)) {
        const path = (file.webkitRelativePath || file.path || file.name).replaceAll('\\', '/');
        for (const [key, want] of Object.entries(FILES)) {
            for (const name of Array.isArray(want) ? want : [want]) {
                // the folder may be the release's own or the one above it: its path ends with the file's
                if ((path === name || path.endsWith('/' + name)) && !found[key]) {
                    found[key] = file;
                    found[key + 'Name'] = name;
                    if (key === 'firmware') {
                        top = path.slice(0, path.length - name.length).replace(/\/$/, '');
                    }
                }
            }
        }
    }
    const missing = ['firmware', 'updater', 'dumper'].filter((k) => !found[k])
        .map((k) => (Array.isArray(FILES[k]) ? FILES[k].join(' / ') : FILES[k]));
    if (missing.length) {
        throw new ReleaseMissing(missing.join(', '));
    }
    const bytes = async (file) => (file.data ? new Uint8Array(file.data) : new Uint8Array(await file.arrayBuffer()));
    const files = {firmware: await bytes(found.firmware), updater: await bytes(found.updater),
        dumper: await bytes(found.dumper), data: found.data ? await bytes(found.data) : null};
    let version = '';
    if (found.version) {
        const text = new TextDecoder().decode(await bytes(found.version));
        version = (text.match(/^(?:OpenDMR|Peperina|Pascal)\s+v?(\S+)/m) || [])[1] || '';
    }
    const addons = [];
    const languages = [];
    for (const file of Array.from(fileList)) {
        const path = (file.webkitRelativePath || file.path || file.name).replaceAll('\\', '/');
        const m = ADDON.exec(path);
        if (m && path.slice(0, m.index) === top) {
            addons.push({file: m[2], bytes: await bytes(file)});
        }
        const l = LANGUAGE.exec(path);
        if (l && path.slice(0, l.index) === top) {
            languages.push({file: l[2], bytes: await bytes(file)});
        }
    }
    release = {name: top.split('/').pop() || 'OpenDMR', version, firmwareName: found.firmwareName,
        dataName: found.dataName || null, files, addons, languages};
    return release;
}

export function currentRelease() {
    return release;
}

function need(key) {
    if (!release) {
        throw new ReleaseMissing(FILES[key]);
    }
    return release.files[key];
}

export async function updaterImage() {
    return need('updater');
}

export async function dumperImage() {
    return need('dumper');
}
