// Light or dark: the system's (auto) or the one chosen, kept in the browser. css/app.css has both of every colour

import {t} from '../i18n.js';
import {icon} from '../icons.js';

const LOOKS = ['auto', 'light', 'dark'];
const ICONS = {auto: 'auto', light: 'sun', dark: 'moon'};
const root = document.documentElement;
const look = () => (LOOKS.includes(root.dataset.look) ? root.dataset.look : 'auto');

export function showLook(button) {
    button.replaceChildren(icon(ICONS[look()]));
    button.title = t('look_' + look());
    button.setAttribute('aria-label', button.title);
}

export function nextLook() {
    root.dataset.look = LOOKS[(LOOKS.indexOf(look()) + 1) % LOOKS.length];
    try {
        localStorage.setItem('look', root.dataset.look);
    } catch (e) {
        // private window
    }
}
