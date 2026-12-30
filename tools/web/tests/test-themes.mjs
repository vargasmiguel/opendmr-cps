// Pascal Noche (id 7) in the themes block (js/codeplug/themes.js): shown by default, hidden and read back, the radio's
// own entry kept, and never more entries than the block has room for. Peperina's (id 6) is not read nor written.
import assert from 'node:assert/strict';
import * as TH from '../../../js/codeplug/themes.js';

const NOCHE = 7;
const DIA = 8;
assert.equal(TH.BUILTIN[NOCHE].name[0], 'Pascal Noche');
assert.equal(TH.BUILTIN[DIA].name[0], 'Pascal Día');
assert.deepEqual([...TH.MENU].sort(), [0, 1, 2, 3, 4, 5, NOCHE, DIA]);
for (const id of [NOCHE, DIA]) {
    assert.deepEqual(TH.lowContrast(TH.BUILTIN[id].colours), []);
}
for (const b of TH.BUILTIN) {
    assert.equal(b.colours.length, TH.ROLES.length, b.name[0]);
}

// Hidden: one entry, as src/graphics/theme.c reads and writes it
let t = TH.emptyThemes();
assert.ok(TH.isDefault(t));
t.builtin[NOCHE].hidden = true;
assert.ok(!TH.isDefault(t));
let bytes = TH.writeThemes(t);
assert.equal(bytes.length, 956);
assert.deepEqual([...bytes.subarray(0, 6)], [1, 1, 0, 0, NOCHE, 2]);
assert.deepEqual([...bytes.subarray(24, 27)], [0x21, 0x4C, 0x0B]);
t = TH.readThemes(bytes);
assert.ok(t.builtin[NOCHE].hidden);
assert.equal(t.builtin[NOCHE].colours, null);

// Shown again here: no entry left in the block
t.builtin[NOCHE].hidden = false;
assert.ok(TH.isDefault(t));
assert.deepEqual([...TH.writeThemes(t).subarray(0, 5)], [1, 0, 0, 0, 0]);

// Shown again by a radio's own switch (firmware before): its entry stays with no flags, nothing changed for the CPS
bytes[5] = 0;
assert.ok(TH.isDefault(TH.readThemes(bytes)));

// 8 of the user's and 6 built-in ones changed fill the block: the 7th has no room, one with an entry has
t = TH.emptyThemes();
for (let i = 0; i < TH.USER_THEMES_MAX; i++) {
    t.user.push({id: TH.freeUserId(t), name: `T${i}`, dark: true, colours: [...TH.BUILTIN[0].colours]});
}
for (let id = 0; id < 6; id++) {
    assert.ok(TH.hasRoom(t, id));
    t.builtin[id].hidden = true;
}
assert.ok(!TH.hasRoom(t, NOCHE));
assert.ok(TH.hasRoom(t, 0));
assert.equal(TH.readThemes(TH.writeThemes(t)).user.length, 8);
t.user.pop();
assert.ok(TH.hasRoom(t, NOCHE));
t.builtin[NOCHE].hidden = true;
assert.equal(TH.freeUserId(t), null);

// Peperina hidden or recoloured in an earlier package: its entry is dropped, the user's theme beside it stays
t = TH.emptyThemes();
t.user.push({id: TH.freeUserId(t), name: 'Mine', dark: true, colours: [...TH.BUILTIN[0].colours]});
t.builtin[0].hidden = true;
bytes = TH.writeThemes(t);
bytes[4] = 6;
t = TH.readThemes(bytes);
assert.ok(t.builtin.every((b) => !b.hidden && !b.colours));
assert.equal(t.user[0].name, 'Mine');
assert.equal(TH.writeThemes(t)[1], 1);

console.log('themes: ok');
