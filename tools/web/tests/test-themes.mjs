// The Peperina theme (id 6) in the themes block (js/codeplug/themes.js): shown by default, hidden and read back, the
// radio's own entry kept, and never more entries than the block has room for.
import assert from 'node:assert/strict';
import * as TH from '../../../js/codeplug/themes.js';

const PEPERINA = 6;
assert.equal(TH.BUILTIN[PEPERINA].name[0], 'Peperina');
for (const b of TH.BUILTIN) {
    assert.equal(b.colours.length, TH.ROLES.length, b.name[0]);
}

// Hidden: one entry, as src/graphics/theme.c reads and writes it
let t = TH.emptyThemes();
assert.ok(TH.isDefault(t));
t.builtin[PEPERINA].hidden = true;
assert.ok(!TH.isDefault(t));
let bytes = TH.writeThemes(t);
assert.equal(bytes.length, 956);
assert.deepEqual([...bytes.subarray(0, 6)], [1, 1, 0, 0, PEPERINA, 2]);
assert.deepEqual([...bytes.subarray(24, 27)], [0x04, 0x1A, 0x14]);
t = TH.readThemes(bytes);
assert.ok(t.builtin[PEPERINA].hidden);
assert.equal(t.builtin[PEPERINA].colours, null);

// Shown again here: no entry left in the block
t.builtin[PEPERINA].hidden = false;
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
assert.ok(!TH.hasRoom(t, PEPERINA));
assert.ok(TH.hasRoom(t, 0));
assert.equal(TH.readThemes(TH.writeThemes(t)).user.length, 8);
t.user.pop();
assert.ok(TH.hasRoom(t, PEPERINA));
t.builtin[PEPERINA].hidden = true;
assert.equal(TH.freeUserId(t), null);

console.log('themes: ok');
