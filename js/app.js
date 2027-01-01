// OpenDMR CPS: the page. The pages are in ui/pages/, one file each; what they share in ui/.

import {Codeplug} from './codeplug/codeplug.js';
import {createFlasher} from './flasher.js';
import {applyTexts, language, languages, setLanguage, t} from './i18n.js';
import {badge} from './brand.js';
import {applyIcons} from './icons.js';
import {RadioLink} from './radio/link.js';
import {VERSION} from './version.js';
import {$, el, fitTopbar, pageHead, progress, status, toast} from './ui/dom.js';
import {exportCsv, importCsv, openFile, saveFile} from './ui/files.js';
import {nextLook, showLook} from './ui/look.js';
import {viewAddons} from './ui/pages/addons.js';
import {viewAprs} from './ui/pages/aprs.js';
import {viewChannels, viewVfo} from './ui/pages/channels.js';
import {viewContacts} from './ui/pages/contacts.js';
import {viewDebug} from './ui/pages/debug.js';
import {viewDmrIds} from './ui/pages/dmrids.js';
import {viewGeneral} from './ui/pages/general.js';
import {viewLanguages} from './ui/pages/languages.js';
import {viewRxGroups, viewZones} from './ui/pages/lists.js';
import {lockedChannels, viewLockouts} from './ui/pages/lockouts.js';
import {viewRadioSettings} from './ui/pages/radio_settings.js';
import {viewSatellites} from './ui/pages/satellites.js';
import {viewSms} from './ui/pages/sms.js';
import {viewSstv} from './ui/pages/sstv.js';
import {viewThemes} from './ui/pages/themes.js';
import {viewStart} from './ui/start.js';
import {connect, readRadio, refreshRadio, speedSelect, speedTitle, writeRadio} from './ui/radio.js';
import {app, checkUnsaved, linkFree, markKept, setConnected, setHooks, watchUnsaved} from './ui/state.js';

/* ---- shared ---- */

function counts() {
    $('countChannels').textContent = app.codeplug.channels.length || '';
    $('countZones').textContent = app.codeplug.zones.length || '';
    $('countContacts').textContent = app.codeplug.contacts.length || '';
    $('countRxGroups').textContent = app.codeplug.rxGroups.length || '';
    $('countAprs').textContent = app.codeplug.aprsConfigs.length || '';
    $('countSatellites').textContent = app.codeplug.satellites.length || '';
    $('countLockouts').textContent = (app.codeplug.lockouts.length + lockedChannels().length) || '';
    $('countSms').textContent = app.codeplug.sms.inbox.length || '';
}

// The start page and back: the page the user was on is kept
let lastTab = 'channels';

const startActions = {
    enter: (tab) => {
        app.tab = tab ?? lastTab;
        render();
    },
    openFile: () => $('fileInput').click(),
    speak: (code) => {
        $('selLang').value = code;
        speak(code);
    },
};

function render() {
    counts();
    const start = app.tab === 'start';
    const wasStart = !$('start').hidden;
    document.body.classList.toggle('at-start', start);
    $('start').hidden = !start;
    if (start) {
        $('content').replaceChildren();
        viewStart($('start'), startActions);
        checkUnsaved();
        return;
    }
    lastTab = app.tab;
    if (wasStart) {
        $('start').replaceChildren();
        showLook($('btnLook'));
        fitTopbar(); // it could not be measured under the start page
    }
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === app.tab));
    const main = $('content');
    main.replaceChildren();
    ({channels: viewChannels, zones: viewZones, contacts: viewContacts, rxGroups: viewRxGroups, vfo: viewVfo,
        general: viewGeneral, radioSettings: viewRadioSettings, satellites: viewSatellites, dmrIds: viewDmrIds,
        lockouts: viewLockouts, sms: viewSms, sstv: viewSstv, aprs: viewAprs, debug: viewDebug, themes: viewThemes, languages: viewLanguages, addons: viewAddons, flasher: app.flasher.view})[app.tab](main);
    checkUnsaved();
}

/* ---- the flasher ---- */

// The port back from a flasher step: the link reopened, then what answers read again (the radio may be on OpenDMR
// now, or on the stock firmware, or still in the bootloader)
async function flasherGiveBack() {
    if (!app.link?.connected) {
        return;
    }
    try {
        await app.link.resume();
    } catch (e) {
        toast(t('error') + ': ' + e.message, 6000);
        app.link = null;
        setConnected(false);
        return;
    }
    await new Promise((resolve) => setTimeout(resolve, 1500)); // a radio restarting after an update answers in ~1 s
    await refreshRadio();
}

app.flasher = createFlasher({
    el, pageHead, toast, status, progress, getLink: () => app.link, getRadio: () => app.radio, linkBusy: () => app.busy,
    giveBack: flasherGiveBack, rerender: () => render(), openAddons: () => {
        app.tab = 'addons';
        render();
    },
});

/* ---- start ---- */

function speak(code) {
    setLanguage(code);
    applyTexts();
    tabTitles();
    speedTitle();
    showLook($('btnLook'));
    fitTopbar();
    render();
}

// The tabs' names as tooltips: in a narrow window only their icons show
function tabTitles() {
    document.querySelectorAll('.tab').forEach((b) => (b.title = t(b.querySelector('[data-i18n]').dataset.i18n)));
    $('btnStart').title = t('startBack');
}

function init() {
    $('version').textContent = 'Pascal CPS v' + VERSION;
    document.querySelector('.brand-mark').append(badge('brand-dog'));
    applyIcons();
    applyTexts();
    tabTitles();
    if (location.hash.startsWith('#instalar')) { // from the web page, with the add-ons chosen there
        app.tab = 'addons';
    }
    $('btnStart').addEventListener('click', () => {
        if (app.busy || app.flasher.isBusy()) { // its progress stays in sight
            toast(t('flBusy'));
            return;
        }
        app.tab = 'start';
        render();
    });
    $('btnLook').addEventListener('click', () => {
        nextLook();
        showLook($('btnLook'));
    });
    showLook($('btnLook'));
    const menu = document.querySelector('.menu');
    document.addEventListener('click', (e) => {
        if (menu.open && (!menu.contains(e.target) || e.target.closest('.menu-box button'))) {
            menu.open = false;
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            menu.open = false;
        }
    });
    document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => {
        app.tab = b.dataset.tab;
        render();
    }));
    $('btnConnect').addEventListener('click', connect);
    RadioLink.text = t;
    speedSelect();
    $('btnRead').addEventListener('click', readRadio);
    $('btnWrite').addEventListener('click', writeRadio);
    $('btnSave').addEventListener('click', saveFile);
    $('btnCsvExport').addEventListener('click', exportCsv);
    $('btnCsvImport').addEventListener('click', () => $('csvInput').click());
    $('csvInput').addEventListener('change', (e) => {
        if (e.target.files.length) {
            importCsv([...e.target.files]);
        }
        e.target.value = '';
    });
    $('btnOpen').addEventListener('click', () => $('fileInput').click());
    $('fileInput').addEventListener('change', (e) => {
        if (e.target.files[0]) {
            openFile(e.target.files[0]);
        }
        e.target.value = '';
    });
    $('btnNew').addEventListener('click', () => {
        if (!linkFree()) {
            return;
        }
        app.codeplug = new Codeplug();
        app.selectedChannel = null;
        markKept('file');
        render();
    });
    const selLang = $('selLang');
    selLang.replaceChildren(...languages().map(({code, name}) => el('option', {value: code}, name)));
    selLang.value = language();
    selLang.addEventListener('change', () => speak(selLang.value));
    window.addEventListener('resize', fitTopbar);
    fitTopbar();
    watchUnsaved();
    render();
}

setHooks({render, counts});
init();
