// The start page: the brand, the radio and the ways in. Over the whole window, before the editor

import {dog, radioPicture, wordmark} from '../brand.js';
import {language, languages, t} from '../i18n.js';
import {icon} from '../icons.js';
import {VERSION} from '../version.js';
import {el, select} from './dom.js';
import {nextLook, showLook} from './look.js';

// enter(tab): into the editor, at that page (null: where the user was); openFile(): asks for a codeplug file;
// speak(code): the interface in that language
export function viewStart(box, {enter, openFile, speak}) {
    const look = el('button', {class: 'ghost icon-only', onclick: () => {
        nextLook();
        showLook(look);
    }});
    showLook(look);
    const lang = select(languages().map(({code, name}) => [code, name]), language(), speak);
    lang.className = 'toolbar-select';
    lang.title = 'Language / 语言';

    const way = (iconName, title, about, onclick) => el('button', {class: 'start-way', onclick}, icon(iconName),
        el('span', {}, el('b', {}, title), el('span', {class: 'muted'}, about)));

    box.replaceChildren(
        el('div', {class: 'start-brand'},
            el('div', {class: 'start-name'}, wordmark('start-word'),
                el('p', {}, el('b', {}, 'HJ6MVV'), ' ', t('startTagline'))),
            dog('start-dog', true)),
        el('div', {class: 'start-side'},
            el('div', {class: 'start-tools'}, lang, look),
            el('div', {class: 'start-main'},
                el('h1', {}, t('startTitle')),
                el('button', {class: 'radio-card', onclick: () => enter(null)},
                    radioPicture('radio-picture'),
                    el('span', {class: 'radio-text'},
                        el('span', {class: 'radio-maker'}, 'Baofeng'),
                        el('span', {class: 'radio-model'}, 'DM-32'),
                        el('span', {class: 'radio-about'}, t('startAbout')),
                        el('span', {class: 'radio-go'}, t('startEnter'), icon('next')))),
                el('div', {class: 'start-ways'},
                    way('open', t('startFile'), t('startFileSub'), openFile),
                    way('puzzle', t('addons'), t('startAddonsSub'), () => enter('addons')),
                    way('chip', t('flasher'), t('startFlasherSub'), () => enter('flasher')))),
            el('p', {class: 'start-foot muted'}, `Pascal CPS v${VERSION}. ${t('credits')}`)));
}
