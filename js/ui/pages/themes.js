// The themes page: the radio's colours

import * as TH from '../../codeplug/themes.js';
import {localText, t} from '../../i18n.js';
import {SCREEN_HEIGHT, SCREEN_WIDTH, SCREENS} from '../screens.js';
import {button, check, download, el, field, iconButton, pageHead, pickFiles, select, toast} from '../dom.js';
import {app, render} from '../state.js';

/* ---- themes: the radio's colours ---- */

// The theme being edited ({builtin: id} or {user: id}) and the screen of the preview
let themePick = {builtin: TH.FIRST};
let themeScreen = 'vfo';
const screenCache = new Map(); // 'vfo/dark' -> its pixels' palette indexes

async function screenPixels(name, kind) {
    const key = `${name}/${kind}`;
    if (!screenCache.has(key)) {
        const packed = Uint8Array.from(atob(SCREENS[name][kind]), (c) => c.charCodeAt(0));
        const stream = new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
        const px = new Uint8Array(bytes.length * 2);
        bytes.forEach((b, i) => px.set([b >> 4, b & 0x0F], 2 * i));
        if (kind === 'light') {
            textOnFills(px);
        }
        screenCache.set(key, px);
    }
    return screenCache.get(key);
}

// The light captures are under a theme whose background and the text on its fills are the same white: that text back to
// its own role, by the fill around it on its row (the nearest one both ways, or a fill as wide as the screen)
function textOnFills(px) {
    const role = (key) => TH.ROLES.findIndex((r) => r.key === key);
    const ON = new Map([[role('accent'), role('onAccent')], [role('panel'), role('panelText')], [role('rx'), role('white')],
        [role('tx'), role('white')]]);
    const ground = role('background');
    const near = 24; // the widest gap inside a letter or between two, in a chip
    for (let y = 0; y < SCREEN_HEIGHT; y++) {
        const row = px.subarray(y * SCREEN_WIDTH, (y + 1) * SCREEN_WIDTH);
        const was = row.slice();
        const fill = (x, step) => {
            for (let i = 1; i <= near; i++) {
                if (ON.has(was[x + (step * i)])) {
                    return was[x + (step * i)];
                }
            }
            return -1;
        };
        const wide = (ON.has(was[2]) && was[2] === was[SCREEN_WIDTH - 3]) ? was[2] : -1;
        for (let x = 0; x < SCREEN_WIDTH; x++) {
            if (was[x] === ground) {
                const left = fill(x, -1);
                const on = (left !== -1 && left === fill(x, 1) && (wide !== -1 || chip(px, x, y, left))) ? left : wide;
                row[x] = ON.get(on) ?? ground;
            }
        }
    }
}

// Is this pixel in a filled chip (its colour above and below too), not between two bars of the S meter?
function chip(px, x, y, fill) {
    const meets = (step) => {
        for (let i = 1; i <= 20; i++) {
            const c = px[((y + (step * i)) * SCREEN_WIDTH) + x];
            if (c === fill) {
                return true;
            }
        }
        return false;
    };
    return meets(-1) && meets(1);
}

// A screen of the radio in these colours: the frame buffer's palette indexes coloured (the capture under a theme as
// dark as this one: its text edges took such colours)
async function drawScreen(canvas, colours, dark) {
    const px = await screenPixels(themeScreen, dark ? 'dark' : 'light');
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(SCREEN_WIDTH, SCREEN_HEIGHT);
    const rgb = colours.map((c) => [(c >> 16) & 0xFF, (c >> 8) & 0xFF, c & 0xFF]);
    px.forEach((idx, i) => img.data.set([...rgb[idx], 255], 4 * i));
    ctx.putImageData(img, 0, 0);
}

// The roles' texts in Spanish, by the English ones (codeplug/themes.js ROLES)
const ROLES_ES = {
    'Background': 'Fondo', 'The main area': 'La zona principal',
    'Lines': 'Líneas', 'Separators, the empty part of bars': 'Separadores y la parte vacía de las barras',
    'Unlit': 'Apagado', 'Unlit S meter segments, digits not typed yet': 'Segmentos apagados del S-meter y dígitos por escribir',
    'Dim text': 'Texto tenue', 'The other channel in dual watch, unlit signal bars':
        'El otro canal en doble escucha y barras de señal apagadas',
    'Labels': 'Etiquetas', 'Zone, labels, units': 'Zona, etiquetas y unidades',
    'Second text': 'Texto secundario', 'Frequency, talk group': 'Frecuencia y grupo',
    'Text': 'Texto', 'Channel name, important values': 'Nombre del canal y valores importantes',
    'Accent': 'Destacado', 'The selected row, the mode chip': 'La fila elegida y la etiqueta del modo',
    'Receive': 'Recepción', 'Receiving, lit S meter segments': 'Al recibir y segmentos encendidos del S-meter',
    'Transmit': 'Transmisión', 'Transmitting, S meter over S9': 'Al transmitir y S-meter por encima de S9',
    'Warning': 'Aviso', 'Low battery, scanning': 'Batería baja y escaneo',
    'Text on fills': 'Texto sobre color', 'Text on the receive, transmit and warning colours':
        'Texto sobre los colores de recepción, transmisión y aviso',
    'Text on accent': 'Texto sobre destacado', 'Text on the selected row and the mode chip':
        'Texto en la fila elegida y en la etiqueta del modo',
    'Panel': 'Panel', 'Status bar, list titles, bottom bar': 'Barra de estado, títulos de listas y barra inferior',
    'Panel text': 'Texto del panel', 'Text on the panel': 'Texto sobre el panel',
    'Panel labels': 'Etiquetas del panel', 'Labels on the panel': 'Etiquetas sobre el panel',
};

const hexColour = (c) => '#' + c.toString(16).padStart(6, '0').toUpperCase();

export function viewThemes(main) {
    const builtinName = (b) => localText({en: b.name[0], zh: b.name[1], es: b.name[2]});
    const roleText = (pair) => localText({zh: pair[0], en: pair[1], es: ROLES_ES[pair[1]]});
    const th = app.codeplug.themes;
    const changed = () => {
        app.codeplug.themesDirty = true;
    };
    const themeName = (pick) => (pick.user !== undefined ?
        (th.user.find((u) => u.id === pick.user)?.name || '—') : builtinName(TH.BUILTIN[pick.builtin]));
    const current = () => {
        if (themePick.user !== undefined) {
            const u = th.user.find((x) => x.id === themePick.user);
            if (u) {
                return {pick: themePick, colours: u.colours, dark: u.dark, user: u};
            }
            themePick = {builtin: TH.FIRST};
        }
        const b = th.builtin[themePick.builtin];
        return {pick: themePick, colours: TH.builtinColours(th, themePick.builtin), dark: b.dark, builtin: b};
    };
    const list = el('div', {class: 'items'});
    const editor = el('div', {class: 'card drawer theme-editor'});
    const canvas = el('canvas', {class: 'theme-screen', width: SCREEN_WIDTH, height: SCREEN_HEIGHT});
    const screens = el('div', {class: 'theme-screens'});
    const SCREEN_NAMES = {vfo: 'VFO', channel: t('channels'), menu: t('themeMenu'), options: t('themeOptions'),
        quick: t('themeQuick'), fm: t('themeFm')};

    function swatches(colours) {
        return el('span', {class: 'swatches'}, [0, 6, 7, 8, 9, 13].map((i) =>
            el('i', {style: `background:${hexColour(colours[i])}`})));
    }

    function addUser(from) {
        const id = TH.freeUserId(th);
        if (id === null) {
            toast(t('themesFull'));
            return;
        }
        const base = from ?? current();
        th.user.push({id, name: TH.fitName(`${themeName(base.pick)} 2`), dark: base.dark, colours: [...base.colours]});
        themePick = {user: id};
        changed();
        draw();
    }

    function drawList() {
        const row = (pick, name, colours, opts) => el('div', {
            class: 'item theme-item' + (((pick.user ?? -1) === (themePick.user ?? -1) &&
                (pick.builtin ?? -1) === (themePick.builtin ?? -1)) ? ' selected' : '') + (opts.hidden ? ' hidden-theme' : ''),
            onclick: () => {
                themePick = pick;
                draw();
            },
        }, swatches(colours), el('span', {class: 'theme-name'}, name),
        opts.tag ? el('span', {class: 'tag'}, opts.tag) : null);
        list.replaceChildren(
            el('div', {class: 'group-title'}, t('themesBuiltin')),
            ...TH.MENU.map((id) => row({builtin: id}, builtinName(TH.BUILTIN[id]), TH.builtinColours(th, id), {
                hidden: th.builtin[id].hidden,
                tag: th.builtin[id].hidden ? t('themeHiddenTag') : (th.builtin[id].colours ? t('themeChangedTag') : null),
            })),
            el('div', {class: 'group-title'}, `${t('themesMine')} (${th.user.length} / ${TH.USER_THEMES_MAX})`),
            ...th.user.map((u) => row({user: u.id}, u.name || '—', u.colours, {})),
            ...(th.user.length ? [] : [el('div', {class: 'muted small', style: 'padding:6px 10px'}, t('themesNoneYet'))]));
    }

    function drawEditor() {
        const c = current();
        // a built-in theme's first change needs its entry in the block
        const room = () => {
            if (!c.builtin || TH.hasRoom(th, themePick.builtin)) {
                return true;
            }
            toast(t('themesNoRoom'));
            draw();
            return false;
        };
        const edit = (fn) => {
            if (!room()) {
                return;
            }
            const first = c.builtin && !c.builtin.colours;
            if (first) { // a built-in theme's first change: its own colours copied
                c.builtin.colours = [...TH.BUILTIN[themePick.builtin].colours];
            }
            fn(c.builtin ? c.builtin.colours : c.user.colours);
            changed();
            if (first) { // its "back to its own colours" button now
                draw();
                return;
            }
            drawList();
            drawWarnings();
            drawScreen(canvas, current().colours, current().dark);
        };
        const warnings = el('div', {class: 'theme-warnings'});
        function drawWarnings() {
            const low = TH.lowContrast(current().colours);
            warnings.replaceChildren(...(low.length ? [el('div', {class: 'muted small'}, t('themeLowContrast')),
                ...low.map((w) => el('div', {class: 'warn-text small'},
                    `${roleText(TH.ROLES[w.a].name)} / ${roleText(TH.ROLES[w.b].name)}: ${w.ratio.toFixed(1)} : 1` +
                    ` (${t('themeAtLeast')} ${w.min})`))] : [el('div', {class: 'muted small'}, t('themeContrastOk'))]));
        }
        const rows = TH.ROLES.map((role, i) => {
            const picker = el('input', {type: 'color', value: hexColour(c.colours[i]).toLowerCase()});
            const hex = el('input', {class: 'mono hex', value: hexColour(c.colours[i]), spellcheck: false, maxLength: 7});
            const set = (v) => edit((colours) => {
                colours[i] = v;
                picker.value = hexColour(v).toLowerCase();
                hex.value = hexColour(v);
            });
            picker.addEventListener('input', () => set(parseInt(picker.value.slice(1), 16)));
            hex.addEventListener('change', () => {
                const m = /^#?([0-9a-f]{6})$/i.exec(hex.value.trim());
                if (!m) {
                    hex.classList.add('invalid');
                    toast(t('badValue'));
                    return;
                }
                hex.classList.remove('invalid');
                set(parseInt(m[1], 16));
            });
            return el('div', {class: 'theme-role'}, picker, hex,
                el('div', {class: 'theme-role-text'}, el('div', {}, roleText(role.name)),
                    el('div', {class: 'muted small'}, roleText(role.use))));
        });
        const head = c.user ? [
            field(t('name'), (() => {
                const input = el('input', {value: c.user.name, maxLength: 16, spellcheck: false});
                input.addEventListener('change', () => {
                    c.user.name = TH.fitName(input.value.trim());
                    input.value = c.user.name;
                    changed();
                    drawList();
                });
                return input;
            })(), {wide: true}),
        ] : [];
        editor.replaceChildren(
            el('div', {class: 'drawer-head'}, el('h3', {}, themeName(themePick)),
                c.user ? iconButton('trash', t('delete'), () => {
                    if (confirm(t('themeDeleteAsk'))) {
                        th.user = th.user.filter((u) => u !== c.user);
                        themePick = {builtin: TH.FIRST};
                        changed();
                        draw();
                    }
                }, 'danger') : null),
            el('div', {class: 'section'},
                el('div', {class: 'fields'}, ...head,
                    field(t('themeKind'), select([[1, t('themeDark')], [0, t('themeLight')]], c.dark ? 1 : 0, (v) => {
                        if (!room()) {
                            return;
                        }
                        if (c.builtin && !c.builtin.colours) {
                            c.builtin.colours = [...TH.BUILTIN[themePick.builtin].colours];
                        }
                        (c.builtin ?? c.user).dark = v === '1';
                        changed();
                        draw();
                    }), {wide: true})),
                c.builtin ? check(t('themeHide'), c.builtin.hidden, (v) => {
                    if (!room()) {
                        return;
                    }
                    const shown = TH.MENU.filter((id) => !th.builtin[id].hidden).length;
                    if (v && shown <= 1 && !th.user.length) {
                        toast(t('themeLastShown'));
                        draw();
                        return;
                    }
                    c.builtin.hidden = v;
                    changed();
                    drawList();
                }) : null,
                el('div', {class: 'theme-actions'},
                    button(t('themeCopy'), 'copy', () => addUser(current()), 'ghost'),
                    (c.builtin && c.builtin.colours) ? button(t('themeRestore'), null, () => {
                        c.builtin.colours = null;
                        c.builtin.dark = TH.BUILTIN[themePick.builtin].dark;
                        changed();
                        draw();
                    }, 'ghost') : null)),
            el('div', {class: 'section'}, el('h4', {}, t('themeColours')), warnings, ...rows));
        drawWarnings();
    }

    // A theme to share (#117): a JSON file of its name, kind and colours
    function exportTheme(c) {
        const name = themeName(c.pick);
        download((name.replace(/[\\/:*?"<>|]+/g, '_').trim() || 'theme') + '.opendmr-theme.json',
            [TH.themeToJson(name, c.dark, c.colours)], 'application/json');
    }

    // Shared themes' files: each one of my themes (while there is room)
    async function importThemes(files) {
        const added = [];
        const bad = [];
        for (const f of files) {
            try {
                const theme = TH.themeFromJson(await f.text());
                const id = TH.freeUserId(th);
                if (id === null) {
                    bad.push(`${f.name}: ${t('themesFull')}`);
                    continue;
                }
                const name = theme.name || TH.fitName(f.name.replace(/(\.opendmr-theme)?\.json$/i, ''));
                th.user.push({id, name, dark: theme.dark, colours: theme.colours});
                added.push(id);
            } catch (e) {
                bad.push(`${f.name}: ${e.message}`);
            }
        }
        if (added.length) {
            themePick = {user: added[added.length - 1]};
            changed();
            draw();
        }
        toast([t('themesImported').replace('{n}', added.length), ...bad].join('\n'), bad.length ? 10000 : 4000);
    }

    function drawScreens() {
        screens.replaceChildren(...Object.keys(SCREENS).map((name) => el('button', {
            class: 'chip' + (name === themeScreen ? ' active' : ''),
            onclick: () => {
                themeScreen = name;
                drawScreens();
                drawScreen(canvas, current().colours, current().dark);
            },
        }, SCREEN_NAMES[name] ?? name)));
    }

    function draw() {
        drawList();
        drawEditor();
        drawScreens();
        drawScreen(canvas, current().colours, current().dark);
    }

    main.append(
        pageHead(t('themes'), el('span', {class: 'spacer'}),
            button(t('themesFactory'), null, () => {
                if (TH.isDefault(th) || !confirm(t('themesFactoryAsk'))) {
                    return;
                }
                app.codeplug.themes = TH.emptyThemes();
                themePick = {builtin: TH.FIRST};
                changed();
                render();
            }, 'ghost'),
            button(t('themesImport'), 'open', () => pickFiles({accept: '.json,application/json', multiple: true}, importThemes),
                'ghost'),
            button(t('themeExport'), 'save', () => exportTheme(current()), 'ghost'),
            button(t('themeNew'), 'plus', () => addUser(null), 'primary')),
        el('p', {class: 'muted', style: 'margin:0 0 10px'}, t('themesIntro')),
        el('div', {class: 'work themes-work'},
            el('div', {class: 'card'}, list),
            editor,
            el('div', {class: 'card theme-preview'}, screens, canvas,
                el('div', {class: 'muted small'}, t('themePreviewNote')))));
    draw();
}
