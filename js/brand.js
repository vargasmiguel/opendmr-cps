// The Pascal brand: the drawing of the dog the program is named after, the name, and the radio's picture. To use another
// drawing, change DOG (240 x 240, the chest ends at the bottom edge). The name's letters are Saira Stencil One's, as shapes
// (SIL OFL 1.1, css/FONTS.txt).

const OUTLINE = [
    '<g fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round">',
    '<path d="M46 240c0-32 14-58 36-70h76c22 12 36 38 36 70z"/><path d="M50 92C36 62 34 30 42 8c26 8 46 26 56 50z"/>',
    '<path d="M190 92c14-30 16-62 8-84-26 8-46 26-56 50z"/>',
    '<path d="M120 42c46 0 78 24 78 66 0 26-10 46-26 58-14 10-32 14-52 14s-38-4-52-14c-16-12-26-32-26-58 0-42 32-66',
    ' 78-66z"/></g>',
].join('');

const DOG = [
    '<path d="M46 240c0-32 14-58 36-70h76c22 12 36 38 36 70z" fill="#1f1816"/>',
    '<path d="M158 170c22 12 36 38 36 70h-26c2-28-6-54-24-70z" fill="#0f0b0a"/>',
    '<path d="M88 178h64c4 22-2 46-10 62H98c-8-16-14-40-10-62z" fill="#fff"/>',
    '<path d="M136 178h16c4 22-2 46-10 62h-14c8-18 12-40 8-62z" fill="#e2d9d6"/>',
    '<path d="M50 92C36 62 34 30 42 8c26 8 46 26 56 50z" fill="#1f1816"/>',
    '<path d="M57 74C49 54 47 36 50 22c14 7 25 18 33 34z" fill="#d98a80"/>',
    '<path d="M190 92c14-30 16-62 8-84-26 8-46 26-56 50z" fill="#0f0b0a"/>',
    '<path d="M183 74c8-20 10-38 7-52-14 7-25 18-33 34z" fill="#c4746b"/>',
    '<path d="M120 42c46 0 78 24 78 66 0 26-10 46-26 58-14 10-32 14-52 14s-38-4-52-14c-16-12-26-32-26-58 0-42 32-66',
    ' 78-66z" fill="#1f1816"/>',
    '<path d="M164 53c21 11 34 29 34 55 0 26-10 46-26 58-10 7-22 11-35 13 26-18 41-42 41-72 0-21-5-40-14-54z"',
    ' fill="#0f0b0a"/>',
    '<path d="M120 42c5 0 9 0 13 1-3 18-2 38 3 54 22 4 38 18 38 39 0 26-24 44-54 44s-54-18-54-44c0-21 16-35 38-39',
    ' 5-16 6-36 3-54 4-1 8-1 13-1z" fill="#fff"/>',
    '<path d="M157 106c11 6 17 17 17 30 0 26-24 44-54 44-6 0-12-1-17-2 34-4 58-30 54-72z" fill="#e2d9d6"/>',
    '<circle cx="74" cy="102" r="19" fill="#5a3420"/><circle cx="166" cy="102" r="19" fill="#5a3420"/>',
    '<circle cx="75" cy="102" r="14" fill="#0a0706"/><circle cx="165" cy="102" r="14" fill="#0a0706"/>',
    '<circle cx="81" cy="95" r="5.500" fill="#fff"/><circle cx="171" cy="95" r="5.500" fill="#fff"/>',
    '<path d="M105 153h30c2 15-4 24-15 24s-17-9-15-24z" fill="#e4576b"/>',
    '<path d="M120 128v18M84 142c4 13 28 17 36 5 8 12 32 8 36-5" stroke="#1f1816" stroke-width="5.500"',
    ' stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    '<path d="M97 113c0-10 46-10 46 0 0 12-13 19-23 19s-23-7-23-19z" fill="#1f1816"/>',
    '<path d="M107 112c5-3 11-4 15-3" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"',
    ' opacity=".6"/><path d="M74 186c28 15 64 15 92 0l6 15c-30 18-74 18-104 0z" fill="#6b8238"/>',
    '<circle cx="120" cy="218" r="13" fill="#ff7a1a"/>',
    '<path d="M113 221a7 7 0 0 1 14 0M120 221v.1" stroke="#1f1816" stroke-width="3.500" stroke-linecap="round"',
    ' fill="none"/>',
].join('');

const NAME = [
    '<path fill="currentColor" d="M65 -688H265V0H65ZM307 -367H331Q363 -367 378 -370Q394 -372 403 -381',
    'Q412 -389 414 -404Q417 -420 417 -451Q417 -482 414 -498Q412 -513 403 -522Q394 -530 378 -532Q362 -535 331 -535H307',
    'V-688H390Q464 -688 510 -674Q557 -659 581 -629Q604 -601 612 -558Q620 -516 620 -451Q620 -389 612 -348',
    'Q605 -307 583 -279Q558 -247 512 -230Q465 -214 390 -214H307ZM880 -688H897L976 -414L861 0H661ZM1105 -122H938',
    'L980 -276H1060L942 -688H1125L1344 0H1140ZM1783 -541Q1737 -543 1709 -543Q1673 -543 1641 -541V-696H1666',
    'Q1748 -696 1836 -685Q1864 -681 1899 -674V-530Q1866 -534 1783 -541ZM1734 -203Q1734 -224 1731 -234',
    'Q1728 -243 1721 -246Q1714 -250 1697 -252L1574 -267Q1465 -279 1427 -338Q1410 -363 1404 -399Q1398 -435 1398 -487',
    'Q1398 -598 1455 -647Q1501 -687 1599 -694V-493Q1599 -480 1600 -471Q1601 -462 1604 -457Q1607 -451 1614 -448',
    'Q1621 -446 1635 -445L1773 -428Q1816 -422 1843 -413Q1870 -404 1889 -385Q1934 -338 1934 -218Q1934 -91 1878 -40',
    'Q1853 -17 1818 -6Q1782 4 1734 7ZM1495 -1Q1444 -6 1418 -11V-157Q1477 -152 1553 -147Q1601 -145 1621 -145',
    'Q1675 -145 1692 -148V8H1681Q1581 8 1495 -1ZM2279 -695Q2287 -696 2304 -696H2330Q2397 -696 2461 -686',
    'Q2494 -681 2512 -676V-533Q2497 -534 2462 -538Q2415 -543 2380 -543Q2341 -543 2318 -540Q2294 -538 2279 -532Z',
    'M2083 -68Q2054 -107 2044 -172Q2033 -236 2033 -344Q2033 -439 2040 -498Q2048 -557 2068 -597Q2089 -638 2130 -660',
    'Q2170 -683 2237 -691V-344Q2237 -288 2239 -236Q2241 -196 2254 -176Q2268 -156 2297 -151Q2325 -145 2380 -145',
    'Q2437 -145 2477 -150Q2493 -151 2516 -155V-10Q2467 1 2405 5Q2371 8 2330 8Q2230 8 2172 -10Q2113 -27 2083 -68Z',
    'M2789 -688H2806L2885 -414L2770 0H2570ZM3014 -122H2847L2889 -276H2969L2851 -688H3034L3253 0H3049ZM3334 -688H3534',
    'V0H3334ZM3576 -161H3790V0H3576Z"/>',
].join('');

// The Baofeng DM-32
const DM32 = [
    '<rect x="25" y="2" width="15" height="92" rx="7.5" fill="#15170f"/><rect x="29" y="6" width="3" height="72" rx="1.5" fill="#43483a"/>',
    '<rect x="74" y="60" width="26" height="22" rx="5" fill="#15170f"/><path d="M80 64v14M87 64v14M94 64v14" stroke="#43483a" stroke-width="2"/>',
    '<rect x="6" y="108" width="8" height="46" rx="4" fill="#43483a"/>',
    '<rect x="10" y="76" width="104" height="190" rx="17" fill="#23261c"/><path d="M27 76h70a17 17 0 0 1 17 17v156a17 17 0 0 1-9 15z" fill="#15170f" opacity=".55"/>',
    '<path d="M45 84h34M49 89h26" stroke="#4f5545" stroke-width="2.500" stroke-linecap="round"/>',
    '<rect x="22" y="97" width="80" height="92" rx="7" fill="#050604"/><rect x="28" y="103" width="68" height="80" rx="2" fill="#214c0b"/>',
    '<path d="M28 103h68v13H28z" fill="#417e1c"/><path d="M33 109.500h22" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="82" y="106.500" width="9" height="5.500" rx="1" fill="#f6f8f3"/>',
    '<path d="M33 128h44" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M33 138h27" stroke="#a3b399" stroke-width="3" stroke-linecap="round"/>',
    '<path d="M28 146h68v18H28z" fill="#d65900"/><path d="M33 155h36" stroke="#080401" stroke-width="5" stroke-linecap="round"/><path d="M33 174h24" stroke="#a3b399" stroke-width="3" stroke-linecap="round"/>',
    '<g fill="#43483a"><rect x="22" y="198" width="22" height="10" rx="4"/><rect x="50" y="196" width="24" height="14" rx="6" fill="#ff7300"/><rect x="80" y="198" width="22" height="10" rx="4"/>',
    '<rect x="22" y="215" width="22" height="10" rx="4"/><rect x="51" y="215" width="22" height="10" rx="4"/><rect x="80" y="215" width="22" height="10" rx="4"/>',
    '<rect x="22" y="231" width="22" height="10" rx="4"/><rect x="51" y="231" width="22" height="10" rx="4"/><rect x="80" y="231" width="22" height="10" rx="4"/>',
    '<rect x="22" y="247" width="22" height="10" rx="4"/><rect x="51" y="247" width="22" height="10" rx="4"/><rect x="80" y="247" width="22" height="10" rx="4"/></g>',
].join('');

function drawing(viewBox, inside, cls, label = '') {
    const box = document.createElement('template');
    box.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + viewBox + '">' + inside + '</svg>';
    const svg = box.content.firstChild;
    svg.setAttribute('class', cls);
    if (label) {
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', label);
    } else {
        svg.setAttribute('aria-hidden', 'true');
    }
    return svg;
}

// outlined: with a white edge, for dark grounds
export const dog = (cls, outlined = false) => drawing('0 0 240 240', (outlined ? OUTLINE : '') + DOG, cls);
export const badge = (cls) => drawing('0 0 240 240', '<rect width="240" height="240" rx="52" fill="#214c0b"/>' +
    '<g transform="translate(12 24) scale(.9)">' + DOG + '</g>', cls);
export const wordmark = (cls) => drawing('65 -696 3725 704', NAME, cls, 'Pascal');
export const radioPicture = (cls) => drawing('0 0 120 268', DM32, cls);
