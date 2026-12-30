// The Pascal brand: the drawing of the dog the program is named after, the name, and the radio's picture. To use another
// drawing, change DOG (240 x 240, the chest ends at the bottom edge). The name's letters are Bagel Fat One's, as shapes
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
    ' opacity=".6"/><path d="M74 186c28 15 64 15 92 0l6 15c-30 18-74 18-104 0z" fill="#ffc93c"/>',
    '<circle cx="120" cy="218" r="13" fill="#ffc93c"/>',
    '<path d="M113 221a7 7 0 0 1 14 0M120 221v.1" stroke="#1f1816" stroke-width="3.500" stroke-linecap="round"',
    ' fill="none"/>',
].join('');

const NAME = [
    '<path fill="currentColor" d="M239 -231V-106Q239 -54 212 -27Q184 0 139 0H138Q89 0 60 -27Q32 -54 32 -106V-247Q32',
    ' -353 64 -408Q96 -463 145 -487L140 -506H123Q77 -506 50 -536Q24 -565 23 -616Q22 -666 50 -697Q77 -728 123',
    ' -728H386Q487 -728 550 -668Q614 -607 614 -477Q614 -383 581 -329Q548 -275 494 -253Q440 -231 377 -231ZM226',
    ' -424Q226 -402 234 -395Q243 -388 265 -388H358Q400 -388 419 -408Q438 -427 438 -463Q438 -499 419 -518Q400 -537',
    ' 358 -537H265Q243 -537 234 -531Q226 -525 226 -502ZM798 0Q724 0 682 -40Q641 -80 641 -152Q641 -224 689 -256Q737',
    ' -289 812 -289Q856 -289 892 -283Q928 -277 957 -266H960V-281Q960 -304 943 -318Q926 -331 900 -330Q875 -330 858',
    ' -327Q840 -324 814 -317Q766 -305 731 -319Q696 -333 683 -374Q671 -417 688 -446Q706 -475 742 -491Q773 -506 812',
    ' -516Q850 -526 895 -526Q1026 -526 1088 -462Q1149 -399 1149 -250V-95Q1149 -54 1124 -27Q1099 0 1055 0Q1007 0 984',
    ' -27Q960 -54 960 -93V-116H940Q940 -90 930 -63Q921 -36 892 -18Q862 0 798 0ZM808 -219Q808 -202 820 -195Q833 -188',
    ' 875 -188Q913 -188 928 -195Q943 -202 943 -219Q943 -235 928 -242Q913 -248 875 -248Q833 -248 820 -242Q808 -235',
    ' 808 -219ZM1447 13Q1378 13 1320 0Q1261 -14 1226 -44Q1191 -73 1191 -122Q1191 -165 1217 -193Q1243 -221 1286',
    ' -221Q1313 -221 1340 -212Q1368 -204 1399 -196Q1430 -188 1466 -188Q1498 -188 1509 -192Q1520 -195 1520 -205Q1520',
    ' -217 1506 -221Q1493 -225 1461 -231L1389 -245Q1344 -254 1302 -268Q1259 -283 1232 -312Q1204 -341 1204 -391Q1204',
    ' -459 1264 -497Q1325 -535 1440 -535Q1506 -535 1558 -522Q1611 -509 1642 -484Q1673 -458 1673 -420Q1674 -379 1651',
    ' -354Q1628 -329 1593 -329Q1568 -329 1542 -336Q1517 -342 1488 -350Q1458 -357 1420 -358Q1393 -360 1376 -355Q1359',
    ' -350 1359 -339Q1359 -327 1379 -322Q1399 -318 1439 -311L1510 -298Q1575 -287 1614 -270Q1652 -254 1669 -225Q1686',
    ' -196 1686 -145Q1686 -92 1656 -56Q1625 -21 1571 -4Q1517 13 1447 13ZM1986 3Q1908 3 1848 -30Q1788 -62 1754',
    ' -122Q1720 -182 1720 -263Q1720 -344 1754 -404Q1788 -464 1848 -497Q1909 -530 1988 -530Q2050 -530 2098 -517Q2145',
    ' -504 2172 -478Q2200 -452 2200 -413Q2200 -366 2176 -340Q2152 -313 2107 -313Q2077 -313 2048 -322Q2018 -331 1972',
    ' -331Q1934 -331 1908 -319Q1882 -307 1882 -275Q1882 -242 1908 -228Q1934 -213 1972 -213Q2003 -213 2024 -219Q2045',
    ' -225 2064 -231Q2083 -237 2107 -237Q2158 -237 2182 -208Q2207 -178 2207 -132Q2207 -93 2178 -62Q2149 -32 2099',
    ' -14Q2049 3 1986 3ZM2389 0Q2315 0 2274 -40Q2232 -80 2232 -152Q2232 -224 2280 -256Q2328 -289 2403 -289Q2447 -289',
    ' 2483 -283Q2519 -277 2548 -266H2551V-281Q2551 -304 2534 -318Q2517 -331 2491 -330Q2466 -330 2448 -327Q2431 -324',
    ' 2405 -317Q2357 -305 2322 -319Q2287 -333 2274 -374Q2262 -417 2280 -446Q2297 -475 2333 -491Q2364 -506 2402',
    ' -516Q2441 -526 2486 -526Q2617 -526 2678 -462Q2740 -399 2740 -250V-95Q2740 -54 2715 -27Q2690 0 2646 0Q2598 0',
    ' 2574 -27Q2551 -54 2551 -93V-116H2531Q2531 -90 2522 -63Q2512 -36 2482 -18Q2453 0 2389 0ZM2399 -219Q2399 -202',
    ' 2412 -195Q2424 -188 2466 -188Q2504 -188 2519 -195Q2534 -202 2534 -219Q2534 -235 2519 -242Q2504 -248 2466',
    ' -248Q2424 -248 2412 -242Q2399 -235 2399 -219ZM2880 0Q2831 0 2806 -26Q2782 -52 2782 -91V-671Q2782 -714 2806',
    ' -742Q2831 -771 2880 -771Q2924 -771 2948 -742Q2972 -714 2972 -673V-91Q2972 -52 2948 -26Q2924 0 2880 0Z"/>',
].join('');

// The Baofeng DM-32
const DM32 = [
    '<rect x="25" y="2" width="15" height="92" rx="7.5" fill="#1b1514"/><rect x="29" y="6" width="3" height="72" rx="1.5" fill="#463a37"/>',
    '<rect x="74" y="60" width="26" height="22" rx="5" fill="#1b1514"/><path d="M80 64v14M87 64v14M94 64v14" stroke="#463a37" stroke-width="2"/>',
    '<rect x="6" y="108" width="8" height="46" rx="4" fill="#463a37"/>',
    '<rect x="10" y="76" width="104" height="190" rx="17" fill="#2a2220"/><path d="M27 76h70a17 17 0 0 1 17 17v156a17 17 0 0 1-9 15z" fill="#1b1514" opacity=".55"/>',
    '<path d="M45 84h34M49 89h26" stroke="#54463f" stroke-width="2.500" stroke-linecap="round"/>',
    '<rect x="22" y="97" width="80" height="92" rx="7" fill="#070505"/><rect x="28" y="103" width="68" height="80" rx="2" fill="#0a2f29"/>',
    '<path d="M28 103h68v13H28z" fill="#12806e"/><path d="M33 109.500h22" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="82" y="106.500" width="9" height="5.500" rx="1" fill="#ffc93c"/>',
    '<path d="M33 128h44" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M33 138h27" stroke="#7fc4b7" stroke-width="3" stroke-linecap="round"/>',
    '<path d="M28 146h68v18H28z" fill="#ffc93c"/><path d="M33 155h36" stroke="#2a0f0a" stroke-width="5" stroke-linecap="round"/><path d="M33 174h24" stroke="#7fc4b7" stroke-width="3" stroke-linecap="round"/>',
    '<g fill="#463a37"><rect x="22" y="198" width="22" height="10" rx="4"/><rect x="50" y="196" width="24" height="14" rx="6" fill="#a3122b"/><rect x="80" y="198" width="22" height="10" rx="4"/>',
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
export const badge = (cls) => drawing('0 0 240 240', '<rect width="240" height="240" rx="52" fill="#a3122b"/>' +
    '<g transform="translate(12 24) scale(.9)">' + DOG + '</g>', cls);
export const wordmark = (cls) => drawing('23 -771 2949 784', NAME, cls, 'Pascal');
export const radioPicture = (cls) => drawing('0 0 120 268', DM32, cls);
