// Where the firmware, the add-ons and the languages come from, the same for the add-ons, flasher and languages pages:
// the last published package, read by itself, or a folder the user chooses

import {t} from '../i18n.js';
import {icon} from '../icons.js';
import {currentRelease} from '../radio/assets.js';
import {fetchLatest, LatestError, PACKAGE_ZIP} from '../radio/latest.js';
import {el, pickFiles} from './dom.js';
import {app, render} from './state.js';

const latest = {state: 'idle', percent: 0, why: ''}; // idle, loading, ready, failed
let helpOpen = false;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const loadingText = () => t('latestLoading').replace('{n}', latest.percent);

async function load() {
    if (latest.state === 'loading') {
        return;
    }
    const before = currentRelease();
    Object.assign(latest, {state: 'loading', percent: 0, why: ''});
    try {
        const files = await fetchLatest((done, total) => {
            latest.percent = total ? Math.floor(100 * done / total) : 0;
            document.querySelectorAll('.latest-loading').forEach((x) => (x.textContent = loadingText()));
        });
        while (app.busy || app.flasher.isBusy()) { // nothing changes under a transfer
            await wait(300);
        }
        // a folder chosen meanwhile stays
        latest.state = (currentRelease() !== before || await app.flasher.pickRelease(files, 'latest')) ? 'ready' : 'failed';
        latest.why = latest.state === 'failed' ? 'latestBad' : '';
    } catch (e) {
        Object.assign(latest, {state: 'failed', why: e instanceof LatestError ? e.why : 'latestOffline'});
    }
    render();
}

function loadNow() {
    load();
    render();
}

// Called by the pages that need it, when shown. A page that brings its own package (data-release="page" on <html>)
// gives it with pickRelease()
export function autoLatest() {
    if (latest.state === 'idle' && !currentRelease() && document.documentElement.dataset.release !== 'page') {
        load();
    }
}

export const pickFolder = () => pickFiles({folder: true}, (files) => app.flasher.pickRelease(files));

// The row "Package" of a status card and the help under it. detail: what the page says of the release in use
export function releaseRows({busy, detail, more = null}) {
    const release = currentRelease();
    const loading = latest.state === 'loading';
    const failed = latest.state === 'failed' && release?.source !== 'latest';
    const value = release ? [`${t(release.source === 'latest' ? 'latestName' : 'latestFolder')}: `, detail]
        : loading ? loadingText() : failed ? `${t('latestFailed')} ${t(latest.why)}` : t('latestNotYet');
    const useLatest = (loading || release?.source === 'latest') ? null
        : el('button', {class: release ? 'ghost' : 'primary', disabled: busy, onclick: loadNow}, icon('download'),
            t(failed && !release ? 'latestRetry' : 'latestUse'));
    const help = el('details', {class: 'release-help', open: helpOpen || (failed && !release)},
        el('summary', {}, t('latestHelpTitle')),
        el('ol', {},
            el('li', {}, t('latestHelp1') + ' ', el('a', {href: PACKAGE_ZIP, target: '_blank', rel: 'noopener'},
                'OpenDMR-Complementos.zip')),
            el('li', {}, t('latestHelp2')),
            el('li', {}, t('latestHelp3'))),
        el('p', {}, t('latestHelpWhole')));
    help.addEventListener('toggle', () => (helpOpen = help.open));
    return [
        el('div', {class: 'fl-status-row release-row'},
            el('span', {class: 'fl-status-label'}, t('latestLabel')),
            el('span', {class: 'fl-status-value' + (release ? '' : ' muted') + (loading && !release ? ' latest-loading' : ''),
                role: 'status'}, value),
            el('div', {class: 'fl-actions'}, useLatest,
                el('button', {class: release?.source === 'folder' ? '' : 'ghost', disabled: busy, onclick: pickFolder},
                    icon('open'), t(release?.source === 'folder' ? 'flChange' : 'flPickRelease')), more)),
        help];
}
