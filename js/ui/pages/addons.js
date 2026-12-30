// The add-ons page: what the radio has installed and what the chosen folder brings, ticked or not, the room they take,
// and one button that leaves the radio as ticked (the firmware of the same folder first, when the radio has another)

import * as AD from '../../codeplug/addons.js';
import {t} from '../../i18n.js';
import {icon} from '../../icons.js';
import {currentRelease} from '../../radio/assets.js';
import {button, dialog, download, el, pageHead, pickFiles, progress, status, timeStamp, toast} from '../dom.js';
import {app, beginTransfer, endTransfer, online, pickRelease, render, setConnected} from '../state.js';

const BOOT_MS = 45000; // the radio back after an update

const loose = new Map();  // id -> {info, bytes, file}: .mod files chosen one by one, over the folder's
let bad = [];             // names of files that are no add-ons
let ticks = new Map();    // id -> bool, what the user changed; the rest as defaultTick()
let working = false;      // apply() runs: the page's own reading waits
let outcome = null;       // {text, bad}: the last result
let releaseSeen = null;   // the release `fromFolder` was made of
let fromFolder = {files: new Map(), bad: [], build: null};

const kb = (n) => `${Math.round(n / 1024)} KB`;
const fill = (key, values) => Object.entries(values).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), t(key));

function errorText(e) {
    if (!(e instanceof AD.AddonError)) {
        return e.message;
    }
    return fill(e.key, e.values.why ? {...e.values, why: t(e.values.why)} : e.values);
}

/* ---- the files ---- */

function readFiles(list) { // [{file, bytes}]
    const files = new Map();
    const wrong = [];
    for (const {file, bytes} of list) {
        try {
            const info = AD.checkFile(bytes);
            files.set(info.id, {info, bytes, file});
        } catch (e) {
            wrong.push(file);
        }
    }
    return {files, bad: wrong};
}

function folder() { // the release's add-ons and firmware build, read once
    const release = currentRelease();
    if (release !== releaseSeen) {
        releaseSeen = release;
        fromFolder = {...readFiles(release?.addons ?? []), build: AD.firmwareBuild(release?.files.data)};
        ticks = new Map();
        outcome = null;
    }
    return fromFolder;
}

const catalog = () => new Map([...folder().files, ...loose]);

async function pickLoose(list) {
    const files = [];
    for (const f of list) {
        files.push({file: f.name, bytes: new Uint8Array(await f.arrayBuffer())});
    }
    const read = readFiles(files);
    for (const [id, f] of read.files) {
        loose.set(id, f);
        ticks.set(id, true);
    }
    bad = read.bad;
    render();
}

/* ---- the radio ---- */

const info = () => app.radioAddons?.info ?? null;
const found = () => app.radioAddons?.found ?? [];
const installed = (id) => found().find((a) => a.id === id) ?? null;

// The folder's firmware is written first: the radio has another build, or one without add-ons
function needsFirmware() {
    const {build} = folder();
    return build !== null && !!app.radioAddons && !app.radioAddons.error && info()?.build !== build;
}

// Those the firmware to run does itself (AD.retired()): never shown, taken away by the button
const isRetired = (a) => AD.retired(a, needsFirmware() ? folder().build : info()?.build);
const leftovers = () => found().filter(isRetired);
const current = () => found().filter((a) => !isRetired(a));

async function readStore() {
    const radio = await app.link.addonInfo();
    return radio ? {info: radio, found: await new AD.Store(app.link, radio).scan()} : {old: true};
}

async function refresh() {
    if (!online() || working || app.busy || !beginTransfer()) {
        return;
    }
    try {
        app.radioAddons = await readStore();
        await app.link.closeScreen();
    } catch (e) {
        app.radioAddons = {error: e.message};
    } finally {
        endTransfer();
        render();
    }
}

/* ---- what is ticked ---- */

function rowsOf() { // [{id, file, there}], the known ones in their order, then the rest by name
    const files = catalog();
    const old = new Set(leftovers().map((a) => a.id));
    const ids = new Set([...files.keys(), ...found().map((a) => a.id)].filter((id) => !old.has(id)));
    const place = (id) => (AD.KNOWN_IDS.includes(id) ? AD.KNOWN_IDS.indexOf(id) : AD.KNOWN_IDS.length);
    return [...ids].map((id) => ({id, file: files.get(id) ?? null, there: installed(id)}))
        .sort((a, b) => place(a.id) - place(b.id) || a.id.localeCompare(b.id));
}

// Untouched: what the radio has; a radio with none yet gets them all
const defaultTick = (row) => (current().length ? !!row.there : !!row.file);
const ticked = (row) => ticks.get(row.id) ?? defaultTick(row);

// Why this add-on can't go in (or, already there, doesn't run), or null. Before an update: against the folder's build
function problem(row) {
    const a = row.file?.info ?? row.there;
    if (needsFirmware()) {
        return (a.build !== null && a.build !== folder().build) ? 'addonOtherFirmware' : null;
    }
    return info() ? AD.refusal(a, info()) : null;
}

function plan() {
    const rows = rowsOf();
    const on = rows.filter(ticked);
    return {rows, on, firmware: needsFirmware(),
        write: on.filter((r) => r.file && !(r.there && AD.same(r.there, r.file.info))),
        remove: rows.filter((r) => r.there && !ticked(r)),
        leftovers: leftovers(),
        blocked: on.filter((r) => r.file && problem(r)),
        used: AD.usedBy(on.map((r) => r.file?.info ?? r.there)),
        size: info()?.size ?? AD.USUAL_SIZE, max: info()?.max ?? Infinity};
}

/* ---- the button ---- */

async function askForeign(store) { // data that isn't add-ons where they go: a copy first
    const answer = await dialog(t('addonForeignTitle'), el('p', {}, t('addonForeign')),
        [[t('cancel'), 'no'], [t('addonForeignGo'), 'yes', 'primary']]);
    if (answer !== 'yes') {
        return false;
    }
    status(t('addonSavingCopy'));
    const copy = await store.read(store.radio.address, store.radio.size, progress);
    download(`dm32-addons-area-${timeStamp()}.bin`, [copy]);
    return true;
}

async function askFirmware(p) {
    const lines = [`${t('flFirmware')}: ${currentRelease().name}`,
        p.write.length ? `${t('addonInstall')}: ${p.write.map((r) => nameOf(r.file.info)).join(', ')}` : null,
        p.remove.length ? `${t('addonRemove')}: ${p.remove.map((r) => nameOf(r.there)).join(', ')}` : null];
    return dialog(t('addonGoFirmware'), el('div', {}, lines.filter(Boolean).map((l) => el('p', {}, l)),
        el('p', {class: 'id-warn'}, t('addonBackupFirst'))),
    [[t('cancel'), 'no'], [t('addonDoBackup'), 'backup'], [t('addonGoAhead'), 'yes', 'primary']]);
}

function openFlasher(task) {
    app.flasher.showTask(task);
    app.tab = 'flasher';
    render();
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// After an update: the radio restarted on the folder's firmware (radio.js asks the port until it answers)
async function radioBack(build) {
    status(t('addonWaitRadio'));
    for (const until = Date.now() + BOOT_MS; Date.now() < until; await wait(500)) {
        if (!online() || app.busy) {
            continue;
        }
        const now = await app.link.addonInfo().catch(() => null);
        if (now?.build === build) {
            return;
        }
        if (now) {
            break;
        }
    }
    throw new AD.AddonError('addonNoRadioBack');
}

async function apply() {
    const p = plan();
    if (working || app.busy || app.flasher.isBusy() || !online()) {
        toast(t('flBusy'));
        return;
    }
    if (p.firmware) {
        const answer = await askFirmware(p);
        if (answer === 'backup') {
            openFlasher('backup');
        }
        if (answer !== 'yes' || !online()) {
            return;
        }
    }
    working = true;
    outcome = null;
    render();
    // the ids and files as they were ticked: the page is drawn again meanwhile
    const wanted = new Map(p.on.map((r) => [r.id, r.file?.bytes ?? null]));
    let transfer = false;
    let changed = null;
    const names = new Map([...found(), ...[...catalog().values()].map((f) => f.info)].map((a) => [a.name, nameOf(a)]));
    const said = (list) => list.map((name) => names.get(name) ?? name).join(', '); // as the page calls them
    const old = p.leftovers.map((a) => a.name);
    try {
        if (p.firmware) {
            if (!await app.flasher.update()) {
                throw new AD.AddonError('addonFirmwareFailed');
            }
            await radioBack(folder().build);
        }
        transfer = beginTransfer();
        if (!transfer) {
            throw new Error(t('flBusy'));
        }
        const {link} = app;
        status(t('addonReading'));
        const radio = await link.addonInfo();
        if (!radio) {
            throw new AD.AddonError('addonOld');
        }
        const store = new AD.Store(link, radio, {
            onProgress: (done, total) => {
                progress(done, total);
                status(`${t('addonWriting')} ${Math.floor(100 * done / total)}% (${link.baud} baud)`);
            },
            onSpeedChange: (baud) => status(t('idRetrySlower').replace('{baud}', baud)),
        });
        link.forget(); // the firmware may be another now
        await link.speedUp(radio.address);
        changed = await store.apply(wanted, () => askForeign(store));
        const removed = changed?.removed.filter((name) => !old.includes(name)) ?? [];
        outcome = changed ? {text: [t('addonDone'),
            changed.installed.length ? `${t('addonInstalled')}: ${said(changed.installed)}.` : null,
            removed.length ? `${t('addonRemoved')}: ${said(removed)}.` : null]
            .filter(Boolean).join(' ')} : {text: t('addonCancelled')};
    } catch (e) {
        outcome = {text: `${t('error')}: ${errorText(e)}`, bad: true};
    }
    progress(0, 0);
    if (transfer) {
        try {
            if (online()) {
                await app.link.speedDown();
                app.radioAddons = await readStore(); // what is there now, whatever happened
                await app.link.closeScreen();
            }
        } catch (e) {
            app.radioAddons = {error: e.message};
        }
        app.busy = false; // endTransfer() without its reading: just done
    }
    if (changed) {
        ticks = new Map([...wanted.keys()].map((id) => [id, true]));
        for (const r of rowsOf()) {
            ticks.set(r.id, wanted.has(r.id));
        }
    }
    working = false;
    status(outcome.text);
    toast(outcome.text, outcome.bad ? 8000 : 5000);
    setConnected(!!app.link?.connected);
}

/* ---- the page ---- */

function rowState(row) { // [text, class]
    const {file, there} = row;
    const why = problem(row);
    if (why && (file || there)) {
        return [t(there && !file ? 'addonNotRunning' : why), 'bad'];
    }
    if (!there) {
        return [t('addonNotThere'), ''];
    }
    if (file && !AD.same(there, file.info)) {
        return [there.version === file.info.version ? t('addonAgain')
            : `${t('addonUpdate')}: ${there.version} → ${file.info.version}`, 'new'];
    }
    return [t('addonThere'), 'ok'];
}

// The add-on's own icon, as the radio's menu shows it (40 x 40, two pixels a byte, the opacity of white), over the
// tile's colour; a radio's add-on the folder does not bring: a general one
const ICON_SIDE = 40;

function iconView(bytes) {
    const at = bytes ? new DataView(bytes.buffer, bytes.byteOffset).getUint32(88, true) : 0;
    const pixels = at ? bytes.subarray(128 + at, 128 + at + (ICON_SIDE * ICON_SIDE / 2)) : [];
    if (pixels.length !== ICON_SIDE * ICON_SIDE / 2) {
        return el('span', {class: 'addon-icon'}, icon('puzzle'));
    }
    const canvas = el('canvas', {width: ICON_SIDE, height: ICON_SIDE});
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(ICON_SIDE, ICON_SIDE);
    pixels.forEach((b, i) => {
        img.data.set([255, 255, 255, (b >> 4) * 17, 255, 255, 255, (b & 15) * 17], i * 8);
    });
    ctx.putImageData(img, 0, 0);
    return el('span', {class: 'addon-icon'}, canvas);
}

// Its name here in the page's language; one without a translation keeps the file's
const nameOf = (a) => (AD.KNOWN_IDS.includes(a.id) ? t('addonName_' + a.id) : a.name);

function rowView(row, busy) {
    const a = row.file?.info ?? row.there;
    const [text, cls] = rowState(row);
    const about = AD.KNOWN_IDS.includes(a.id) ? t('addonAbout_' + a.id) : '';
    const box = el('input', {type: 'checkbox', checked: ticked(row), disabled: busy});
    box.addEventListener('change', () => {
        ticks.set(row.id, box.checked);
        outcome = null;
        render();
    });
    return el('label', {class: 'addon-row' + (box.checked ? ' on' : '')}, box, iconView(row.file?.bytes),
        el('div', {class: 'addon-text'},
            el('div', {class: 'addon-name'}, nameOf(a), el('span', {class: 'muted'}, a.version)),
            about ? el('div', {class: 'muted'}, about) : null),
        el('div', {class: 'addon-side'},
            el('span', {class: 'addon-state ' + cls}, text),
            el('span', {class: 'muted'}, `${kb(AD.usedBy([a]))} · ${kb(a.memory)} RAM`)));
}

function roomView(p) {
    const now = AD.usedBy(found());
    const over = p.used > p.size;
    const width = (n) => `width:${Math.min(100, 100 * n / p.size)}%`;
    return el('div', {class: 'addon-room' + (over ? ' over' : '')},
        el('div', {class: 'addon-room-head'}, el('b', {}, t('addonRoom')),
            el('span', {}, fill('addonRoomText', {used: kb(p.used), size: kb(p.size)}))),
        el('div', {class: 'addon-bar', role: 'meter', 'aria-valuemin': 0, 'aria-valuemax': p.size,
            'aria-valuenow': p.used, 'aria-label': t('addonRoom')}, el('i', {style: width(p.used)})),
        el('div', {class: 'muted'}, over ? fill('addonRoomOver', {n: kb(p.used - p.size)})
            : fill('addonRoomLeft', {n: kb(p.size - p.used)}),
        info() && now !== p.used ? ` · ${fill('addonRoomNow', {n: kb(now)})}` : null));
}

export function viewAddons(main) {
    if (online() && !app.radioAddons && !working && !app.busy) {
        refresh();
    }
    const release = currentRelease();
    const {build, bad: folderBad} = folder();
    const p = plan();
    const busy = working || app.busy || app.flasher.isBusy();
    const radio = app.radioAddons;
    const radioText = !app.link?.connected ? t('flRadioNotConnected')
        : !app.radio ? t('flRadioNoAnswer')
            : `${t('flFirmware')} ${app.radio.git || ''} · ` + (!radio ? t('addonReading') : radio.error ? `${t('error')}: ${radio.error}`
                : radio.old ? t('addonOldShort') : fill('addonCount', {n: current().length}));
    const wrong = [...folderBad, ...bad];

    // why the button is off, or what it is going to do
    let hint = null;
    if (!online()) {
        hint = t(app.link?.connected ? 'addonStock' : 'idConnectFirst');
    } else if (radio?.old && build === null) {
        hint = t(release ? 'addonFolderWithout' : 'addonOld');
    } else if (p.used > p.size) {
        hint = fill('addonRoomOver', {n: kb(p.used - p.size)});
    } else if (p.on.length > p.max) {
        hint = fill('addonTooMany', {max: p.max});
    } else if (p.blocked.length) {
        const [r] = p.blocked;
        hint = fill('addonRefused', {name: nameOf(r.file.info), why: t(problem(r))});
    } else if (radio?.info && !p.firmware && !p.write.length && !p.remove.length && !p.leftovers.length) {
        hint = t('addonNothing');
    }
    const ready = !busy && !!radio && !radio.error && hint === null;
    const doing = [p.firmware ? t('addonFirmwareToo') : null,
        p.write.length ? `${t('addonInstall')}: ${p.write.length}` : null,
        p.remove.length ? `${t('addonRemove')}: ${p.remove.length}` : null,
        p.leftovers.length ? t('addonRetired') : null].filter(Boolean).join(' · ');

    main.append(pageHead(t('addons')), el('div', {class: 'fl-scroll'}, el('div', {class: 'card form-card addon-card'},
        el('p', {class: 'muted addon-intro'}, t('addonIntro')),
        el('div', {class: 'fl-status'},
            el('div', {class: 'fl-status-row'},
                el('span', {class: 'fl-status-label'}, t('flRadioNow')),
                el('span', {class: 'fl-status-value' + (app.radio ? '' : ' muted')}, radioText),
                online() ? el('button', {class: 'ghost', disabled: busy, onclick: () => {
                    app.radioAddons = null;
                    refresh();
                }}, icon('scan'), t('langReadRadio')) : null),
            el('div', {class: 'fl-status-row'},
                el('span', {class: 'fl-status-label'}, t('flStepFolder')),
                el('span', {class: 'fl-status-value' + (release ? '' : ' muted')}, release
                    ? `${release.name} · ${fill('addonCount', {n: folder().files.size})}` : t('addonFolderSub')),
                el('div', {class: 'fl-actions'},
                    el('button', {class: release ? '' : 'primary', disabled: busy,
                        onclick: () => pickFiles({folder: true}, pickRelease)},
                    icon('open'), t(release ? 'flChange' : 'flPickRelease')),
                    el('button', {class: 'ghost', disabled: busy,
                        onclick: () => pickFiles({accept: '.mod', multiple: true}, pickLoose)}, t('addonPickFiles'))))),
        roomView(p),
        el('div', {class: 'id-write addon-go'},
            el('button', {class: 'primary', id: 'addonApply', disabled: !ready, onclick: apply}, icon('upload'),
                t(p.firmware ? 'addonGoFirmware' : 'addonGo')),
            el('span', {class: 'muted'}, working ? t('addonDontUnplug') : (hint ?? doing)),
            (app.link?.connected && !app.radio) ? button(t('addonOpenFlasher'), 'chip', () => openFlasher('install'), 'ghost')
                : null),
        outcome ? el('p', {class: 'addon-outcome' + (outcome.bad ? ' bad' : ''), role: 'status'}, outcome.text) : null,
        wrong.length ? el('p', {class: 'id-warn'}, `${wrong.join(', ')}: ${t('addonBadFile')}`) : null,
        p.rows.length ? el('div', {class: 'addon-list'}, p.rows.map((r) => rowView(r, busy)))
            : el('p', {class: 'muted'}, t('addonNone')),
        el('p', {class: 'muted id-hint'}, t('addonWhileOpen')))));
}
