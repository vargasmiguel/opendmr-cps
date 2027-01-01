# Changelog

## 0.22.0-pascal

- **SSTV** page, from VA3BPF's OpenDMR CPS: open a picture, choose the mode and write it to the radio as the image to send;
  list the received images, read one or all and save them as PNG. Needs the SSTV add-on in the radio.
- Here the images end where the installed add-ons begin: PD290 is not offered for the image to send, as it would be written
  over them.

## 0.21.0-pascal

- **Add-ons**, **Flasher** and **Languages** pages: the last published version is downloaded by itself when one of them is
  opened, from the `publicado` branch of vargasmiguel/OpenDMR: nothing to download or unzip before. Each file's size and
  SHA-256 are checked; an incomplete or changed one is never used.
- A folder still works, for a computer without internet, and the pages say how: the whole unzipped package, not the zip nor
  single files. **Use the last published** goes back to the downloaded one.
- The package's Spanish is ready on the Languages page, without choosing its folder again.

## 0.20.0-pascal

- The interface, the guides and this file in Spanish and English only: the Chinese and Russian ones are out. A browser
  where one of those was chosen takes its own language, else English.
- **Languages** page: Chinese is no longer offered for the radio's menus; one already in the radio can be deleted there.
  Nothing in the radio is erased by itself, and channel names in Chinese are read and written as before.
- README and CSV guide in Spanish (`README.md`, `docs/csv.md`) and English, with pictures of the pages.

## 0.19.0-pascal

- New drawings: Pascal's portrait on the start page and as the mark, and the DM-32 as it is.

## 0.18.1-pascal

- **Themes** page: the preview of a light theme shows the text on the bars and the selected row in its own colour.

## 0.18.0-pascal

- New colours on every page: military green with orange details, light and dark (dark until another is chosen). Red is
  only for errors and what can't be undone. The name in Saira Stencil One; the dog's collar is military green.
- **Themes** page: **Pascal Noche** and **Pascal Día** (ids 7 and 8), first in the radio's menu, take the place of
  Peperina (id 6), which is no longer read or written. The user's themes stay as they are.
- Credits by callsign: VA3BPF, LU8HPA and HJ6MVV.

## 0.17.1-pascal

- **Add-ons** page: the result and the question before installing name the add-ons as the list does.
- **Flasher** page: in a low window the log leaves the steps in sight.

## 0.17.0-pascal

- A **start page**: Pascal, HJ6MVV and the ways in (the DM-32, a saved file, the add-ons, the flasher). The mark at the
  top left goes back to it. The web page opens the add-ons directly (`#instalar`).
- New look on every page, light and dark: as the system, or chosen with the button beside the language. Errors are amber
  with a sign, never the brand's red. Text in Atkinson Hyperlegible Next (`css/FONTS.txt`), in the page itself.
- The pages in three groups (codeplug, radio, firmware); CSV and the cable's speed under **More**.
- **Add-ons** page: each one's own icon and its name in the page's language. **Themes** page: fits a narrow window.
- Spanish: every text translated.
- Nothing changed in how the radio is read, written, backed up or flashed.

## 0.16.0-pascal

- The program is called **Pascal CPS**, as its firmware; based on OpenDMR, credited in the header and on the General page.
  Radios with OpenDMR or an earlier package update as before, and the file names stay.

## 0.15.1-complementos

- **Add-ons** page: the text messages are in the firmware again. A radio with that add-on from before loses it with the
  next press of the button; a firmware that still needs it keeps it.
- **Themes** page: says which themes the radio's Auto takes. Peperina is hidden and shown here only, as the others.

## 0.15.0-complementos

Goes with the firmware of the `complementos` branch (its docs/addons.md). Not tried with a radio yet.

- **Add-ons** page: the installable add-ons in the radio and those of the chosen release folder (`addons/*.mod`), or
  single `.mod` files; tick what the radio should have. The room they take is shown before anything is written, and what
  does not fit or was made for another firmware is not written. One button updates the firmware when the folder has
  another build, waits for the radio, then installs, updates and removes.

## 0.15.0 (2026-12-23)

Goes with OpenDMR 0.13.0.

- **TETRA channels**: mode TETRA (receive only) on the Channels page and in CSV import / export (Channel Type
  `TETRA`); a TETRA channel needs no transmit frequency ([#103](https://github.com/va3bpf/opendmr-cps/pull/103),
  OpenDMR [#669](https://github.com/va3bpf/OpenDMR/issues/669)).
- The new Chinese font file (`cjk.bin` from [opendmr-languages](https://github.com/va3bpf/opendmr-languages), with
  20 px characters) is written on the Languages page as before; update the firmware to 0.13.0 first.

## 0.14.6 (2026-12-22)

Goes with OpenDMR 0.12.10.

- The DMR ID database now ends at 0x300000.
- Messages: APRS text messages (sent and received over FM) are shown with the others
  ([#99](https://github.com/va3bpf/opendmr-cps/pull/99), OpenDMR [#663](https://github.com/va3bpf/OpenDMR/issues/663)).
- Satellites: a **Digital mode** (DMR, P25, D-STAR or C4FM) for a satellite's voice frequencies, for its digital
  voice days ([#98](https://github.com/va3bpf/opendmr-cps/pull/98), OpenDMR [#388](https://github.com/va3bpf/OpenDMR/issues/388)).
- VFO step **8.33 kHz** ([#97](https://github.com/va3bpf/opendmr-cps/pull/97), OpenDMR [#636](https://github.com/va3bpf/OpenDMR/issues/636)).
- Receive-only bands as the firmware has them ([#96](https://github.com/va3bpf/opendmr-cps/pull/96), OpenDMR [#629](https://github.com/va3bpf/OpenDMR/issues/629)).

## 0.14.5 (2026-12-20)

Goes with OpenDMR 0.12.9.

- Zones: up to 80 channels a zone also in a codeplug read in the stock format, which kept 16
  ([#87](https://github.com/va3bpf/opendmr-cps/pull/87), [#86](https://github.com/va3bpf/opendmr-cps/issues/86)).
  The zones are now always stored with 80 channels a zone.
- Channels: NXDN **Rate**, NXDN48 or NXDN96; NXDN96 transmits with firmware 0.12.9
  ([#90](https://github.com/va3bpf/opendmr-cps/pull/90), [#91](https://github.com/va3bpf/opendmr-cps/pull/91), OpenDMR [#372](https://github.com/va3bpf/OpenDMR/issues/372)).
- Channels: YSF **Voice**, DN (default) or VW (full rate)
  ([#92](https://github.com/va3bpf/opendmr-cps/pull/92), OpenDMR [#310](https://github.com/va3bpf/OpenDMR/issues/310)).
- DMR IDs: optional **NXDN IDs** (RadioID's nxdn.csv) written with the DMR IDs, for NXDN callers' names with firmware
  0.12.9 ([#93](https://github.com/va3bpf/opendmr-cps/pull/93), OpenDMR [#401](https://github.com/va3bpf/OpenDMR/issues/401)).
- Settings: **DMR mic** is now **Digital mic**, the mic gain of every digital mode
  ([#89](https://github.com/va3bpf/opendmr-cps/pull/89), OpenDMR [#607](https://github.com/va3bpf/OpenDMR/issues/607)).

## 0.14.4 (2026-12-09)

Goes with OpenDMR 0.12.3.

- Unsaved changes: a dot on **Save file** and **Write radio** until the codeplug is saved or written, and "● " in the
  tab title ([#79](https://github.com/va3bpf/opendmr-cps/pull/79), [#71](https://github.com/va3bpf/opendmr-cps/issues/71), thanks Jamyn).
- Settings → Display: **Standby LED**, the green LED flashes briefly every 4 s while the radio is idle
  ([#80](https://github.com/va3bpf/opendmr-cps/pull/80), OpenDMR [#415](https://github.com/va3bpf/OpenDMR/issues/415)).
- Settings: **Rx AGC** as named levels: Off, Very soft, Soft, Medium, Loud, Max
  ([#83](https://github.com/va3bpf/opendmr-cps/pull/83), OpenDMR [#448](https://github.com/va3bpf/OpenDMR/pull/448)).

## 0.14.3 (2026-12-07)

Goes with OpenDMR 0.12.2.

- Satellites: the ISS preset's APRS on **437.825 MHz** simplex, ARISS's frequency since late February 2026
  ([#76](https://github.com/va3bpf/opendmr-cps/pull/76), OpenDMR [#394](https://github.com/va3bpf/OpenDMR/issues/394)).
  An ISS already in a codeplug keeps 145.825: change its APRS frequencies on the Satellites page.
- VFO page: a VFO whose power follows the default power is shown so, and no longer saved as its own power just by
  opening the page ([#74](https://github.com/va3bpf/opendmr-cps/pull/74), thanks Jamyn).
- Text messages: one deleted while Write radio is running is no longer lost from the delete list; it goes with the
  next write ([#75](https://github.com/va3bpf/opendmr-cps/pull/75), thanks Jamyn).

## 0.14.2 (2026-12-06)

Goes with OpenDMR 0.12.1.

- DCS: the 104 standard codes, not 83 ([#69](https://github.com/va3bpf/opendmr-cps/pull/69), with OpenDMR
  [#378](https://github.com/va3bpf/OpenDMR/pull/378)): 036, 053, 122 ... are in the tone lists and CSV import. With
  firmware before 0.12.1 these 21 codes go out as an empty DCS word.
- Radio settings → Display → **P25 ID lookup** ([#68](https://github.com/va3bpf/opendmr-cps/pull/68), OpenDMR
  [#357](https://github.com/va3bpf/OpenDMR/pull/357)). Fix: "LEDs" and "DMR CRC" were shown inverted and written back
  inverted.
- CSV DCS test updated for the 104 codes ([#70](https://github.com/va3bpf/opendmr-cps/pull/70), thanks Jamyn).

## 0.14.1 (2026-12-05)

Goes with OpenDMR 0.12.0: use this one to update a radio to OpenDMR 0.12.0.

- Flasher ([#65](https://github.com/va3bpf/opendmr-cps/pull/65)): after an update, the watchdog is turned off on the
  firmware's new cable command line (OpenDMR 0.12.0), and as before for an older firmware. With CPS 0.14.0 an update to
  OpenDMR 0.12.0 is written but ends with "the radio did not come back" (power it off and on).
- Reads and writes checked with the radio's sector CRCs ([#55](https://github.com/va3bpf/opendmr-cps/pull/55), in
  [#64](https://github.com/va3bpf/opendmr-cps/pull/64)): a byte garbled on the cable is read again or written again.
- One codeplug read or write at a time ([#53](https://github.com/va3bpf/opendmr-cps/pull/53)); VFOs follow deleted or
  replaced contacts and TG lists ([#52](https://github.com/va3bpf/opendmr-cps/pull/52)); CSV import reports names
  several records share ([#54](https://github.com/va3bpf/opendmr-cps/pull/54)) and clears DCS codes the radio can't send
  ([#61](https://github.com/va3bpf/opendmr-cps/pull/61)). Thanks Jamyn.

## 0.14.0 (2026-12-04)

Goes with OpenDMR 0.11.0.

- D-STAR ([#56](https://github.com/va3bpf/opendmr-cps/pull/56)): channels in mode D-STAR; a channel's route (direct, or
  via the repeater of the D-STAR settings), also in the channel list and the CSV ("D-STAR Repeater"); General → D-STAR:
  the repeater's callsign and module, MY2, YOUR and the message the radio sends.
- Contributing rules ([#57](https://github.com/va3bpf/opendmr-cps/pull/57)): CONTRIBUTING.md; untested pull requests,
  drafts older than 7 days and pull requests to main are closed.

## 0.13.3 (2026-12-03)

Fixes for 0.13.2; goes with OpenDMR 0.10.4.

- Radio settings ([#47](https://github.com/va3bpf/opendmr-cps/pull/47), [#45](https://github.com/va3bpf/opendmr-cps/issues/45),
  thanks Jamyn): the page shows its settings again; in 0.13.2 it showed only the group buttons once radio settings
  were read or opened ("groupName is not defined").
- Write radio ([#46](https://github.com/va3bpf/opendmr-cps/pull/46), thanks Jamyn): changed custom data blocks (NXDN
  ID, language, themes, satellites, scan lockouts, boot image) go into the radio's own chain by type, so a block the
  radio added after the read (a side key assignment, the FM radio's list) is kept instead of overwritten. An edit
  saved to a file before Write radio, or left by a failed write, is still written.
- The page declares the language it shows from the start ([#48](https://github.com/va3bpf/opendmr-cps/pull/48),
  thanks Jamyn): Chrome no longer offers to translate it from Chinese.

## 0.13.2 (2026-12-02)

Goes with OpenDMR 0.10.4.

- P25 trunking on a channel (OpenDMR 0.10.4, [#42](https://github.com/va3bpf/opendmr-cps/pull/42)): the channel
  editor's P25 section has a **P25 trunking** checkbox: the channel is a trunked system's control channel, which the
  radio follows and never transmits on (byte 50, bit 0x01). The channel list tags such channels, Channels.csv has a
  `P25 Trunk` column at the end, and a P25 channel's contact is called its talkgroup / contact.
- Review before writing ([#42](https://github.com/va3bpf/opendmr-cps/pull/42), the idea and code from
  [#40](https://github.com/va3bpf/opendmr-cps/pull/40), mvisions): what the codeplug refers to that is not there (a
  channel's contact, a zone's channel, a TG list's contact) and frequencies outside the radio's bands are listed
  before a write; **Write anyway** goes on. A channel that never transmits (Rx only, a P25 control channel) isn't
  checked for its Tx frequency.
- Flasher update ([#38](https://github.com/va3bpf/opendmr-cps/pull/38), [OpenDMR #267](https://github.com/va3bpf/OpenDMR/issues/267)):
  a cable that passes the speed test but damages sectors or garbles replies at that speed makes the update go on one
  speed slower (750000, 375000, 250000, 115200) instead of stopping.
- APRS page ([#39](https://github.com/va3bpf/opendmr-cps/pull/39), [OpenDMR #269](https://github.com/va3bpf/OpenDMR/issues/269)):
  the beacon frequency's help says what the firmware does with it.
- YSF channels (firmware 0.10.0 and later, opendmr_mode 0xA7): the mode in the channel and VFO editors and in CSV
  (Channel Type `YSF`), with its DG-ID (0 - 99, column `DG-ID`). YSF has no talk group: contact and TG list are not
  shown, and received calls are not filtered by the DG-ID. Stored as the firmware does: a digital channel with
  byte 37 = 0xA7, the DG-ID in byte 44 and the tag 0xB0 in byte 42. Without the CPS a YSF channel read and written
  back became a DMR channel.
- Interface languages: one file per language in `js/lang/` (`en.js` has every text; a text another language leaves
  out shows in English). serve.py, build.py and release.py find the files there: a new file is a new language,
  nothing else to change. The language button is now a menu of them; the browser's language picks the first one.
- Sources: `js/app.js` split up: one file per page in `js/ui/pages/`, the shared parts in `js/ui/` (`dom.js`: the
  DOM and form helpers; `state.js`: the codeplug, the link, the radio as `app.*`; `radio.js`: connect, read, write;
  `files.js`: codeplug and CSV files). `app.js` keeps the start and the page switch. The page works as before.
- Sources: the parts the pages repeated are shared: `download()` (the codeplug, CSV, messages, satellites, themes,
  receive and debug logs) lets the file's URL go a moment after the click, as some browsers need; `pickFiles()`
  for the file choosers; `localText()` for the texts kept with the radio's menus and the themes, so a new language
  shows English there. Themes page: the built-in themes show their Spanish names.
- Russian interface ([#32](https://github.com/va3bpf/opendmr-cps/pull/32), mvisions): `js/lang/ru.js`; the texts it
  does not have yet (the debug log) show in English. `tools/web/tests/test-i18n.mjs` checks every language file
  against `en.js`: no unknown key, the same placeholders.
- Toolbar: two rows whenever one does not fit, measured, not from 900 px down: the width depends on the language (at
  1080 - 1366 px Connect / Read / Write and the language menu were cut off even in English). Sidebar: a longer page
  name takes two lines, and the sidebar scrolls when the window is low.

## 0.13.1 (2026-11-28)

- Debug page: "Save the log" reads the radio's debug log (needs OpenDMR 0.10.2: the lines the firmware writes where
  something fails), saves it as a text file to attach to an issue and shows the last lines
  ([OpenDMR #225](https://github.com/va3bpf/OpenDMR/pull/225)).
- Languages page: the font area goes on to 0x68C000 (OpenDMR 0.10.2), room for the new cjk.bin (3.75 MB, with the
  24 px names of dual watch). An older firmware refuses the writes past its end: update the firmware first.
- Radio settings: Dual Watch on / off (Radio group), and the settings page scrolls inside its panel.
- Toolbar: below 900 px it no longer overflows: the buttons split into two rows at the group division, always visible.
  Row 1: brand + New / Open / Save / CSV. Row 2: cable speed + Connect / Read / Write and the language.
- Radio settings: the DTMF timing ([OpenDMR #177](https://github.com/va3bpf/OpenDMR/issues/177)): digits a second,
  the delay before the first digit, the first digit and * / # longer, the hold after the last one. A codeplug from
  another tool can have a slow rate there (1 or 2 digits a second: a node number takes 4 - 9 s); 5 digits a second
  is our default. Values the radio can't use are shown as it takes them.
- Radio settings: one group a page (General, Radio, Display, Sound, APRS, DTMF), chosen at the top.
- DCS: D346 in the tone lists, not D345 (not a DCS code: the radio sent no valid code with it); D345 in a codeplug
  or a CSV file is read as D346 ([OpenDMR #206](https://github.com/va3bpf/OpenDMR/issues/206)).

## 0.13.0 (2026-11-24)

- Messages page (needs OpenDMR 0.9.0): the radio's 16 quick texts edited (inserted with # while writing a message,
  63 bytes each), its inbox and outbox read (32 messages each; the outbox with delivered / sent / not sent), the ones
  ticked deleted, exported as CSV. A message is deleted only if it is still the same one on the radio, so one that
  arrived after the read is never removed ([OpenDMR #156](https://github.com/va3bpf/OpenDMR/pull/156)).
- Flasher page (thanks Pablo LU8HPA, [#11](https://github.com/va3bpf/opendmr-cps/pull/11)): update OpenDMR, install
  it on a stock radio, back up and restore the program and data flash, all from the unzipped OpenDMR release folder,
  over the toolbar's port and cable speed.
- Table cards with rounded corners; page heads one height, so the page no longer jumps when you switch
  ([#18](https://github.com/va3bpf/opendmr-cps/pull/18)).

## 0.12.0 (2026-11-22)

- Themes: Export theme saves the chosen theme (name, light or dark, colours) to a JSON file; Import themes adds such
  files as your own themes, to share them
  ([OpenDMR #117](https://github.com/va3bpf/OpenDMR/issues/117)).
- "No room for the themes in the custom data" with plenty of room: the radio's custom data area held invalid data
  where a free place should be (zeros), and nothing could be added after it. Only when a change needs a new block
  there, the CPS now asks whether to clear the invalid part (the valid blocks before it are kept); once written, it
  doesn't ask again. A block of another length is no longer resized in place over the blocks after it
  ([OpenDMR #124](https://github.com/va3bpf/OpenDMR/issues/124); also "no room for the NXDN ID", #16).
- Cable speed (toolbar, before Connect): “Auto speed” ticked as before (the fastest the cable keeps for the long writes, slower
  when sectors fail), or, unticked, the speed typed in the box (115200 ... 1312500, the radio’s nearest) used for every read and write, the codeplug too; an
  error says when the cable does not keep it. Kept in the browser. After a failed write the next try waits for the
  radio to drop the request cut short ([OpenDMR #125](https://github.com/va3bpf/OpenDMR/issues/125)).

## 0.11.1 (2026-11-21)

- Languages page: the languages and the Chinese font come from
  [opendmr-languages](https://github.com/va3bpf/opendmr-languages) now (OpenDMR 0.8.1 no longer has a languages
  folder in its zip): download it, choose its languages folder; the languages found are ticked.

## 0.11.0 (2026-11-21)

- Boot screen image (General page): choose a picture, it becomes the radio's 240 x 320 power-on screen in 16
  colours (custom data block type 1), or take the preset; shown when Radio settings -> Boot screen is on. Needs
  OpenDMR 0.8.0 ([#14](https://github.com/va3bpf/opendmr-cps/pull/14), by vargasmiguel).
- Languages page: the radio's interface languages are files now (OpenDMR 0.8.0: the firmware has English only).
  Choose the languages folder of the OpenDMR zip: Chinese and Spanish are ticked, Write puts them in the radio with
  the font Chinese needs (cjk.bin, about 2 minutes); what the radio has already is not written again. A language
  whose font is neither in the radio nor chosen is pointed out (the radio would show "??"). Languages and fonts in
  the radio are listed and can be deleted. Radio settings: the language list is English and the radio's languages
  (custom data "DT" 8, the language code).

## 0.10.0 (2026-11-20)

- M17 channels (firmware with M17, opendmr_mode 0xA6): the mode in the channel and VFO editors, the CSV files
  (Channel Type `M17`); a channel's CAN (0 - 15, column `CAN`). M17 transmits to ALL from the callsign under General.
  Before, an M17 channel read into the CPS and written back became a DMR channel.
- DMR ID database: a sector write that fails is retried at lower cable speeds, and the speed in use is shown while
  writing ([#9](https://github.com/va3bpf/opendmr-cps/pull/9), [#10](https://github.com/va3bpf/opendmr-cps/pull/10)).

## 0.9.0 (2026-11-19)

- Themes page: make your own colour themes for the radio (up to 8), recolour a built-in theme or hide it from the
  radio's menu, previewed on the radio's own screens (home, menu, display options, quick menu, FM radio), with a
  warning for colour pairs that may be hard to read. Needs OpenDMR 0.6.0.
- Spanish interface, and the radio's menu language (English, Chinese, Spanish) in the radio settings; thanks to
  vargasmiguel ([#7](https://github.com/va3bpf/opendmr-cps/pull/7)).

## 0.8.3 (2026-11-18)

- Channels and contacts: delete many at once. Tick them (the box in the header ticks all those the filter shows),
  then "Delete ticked"; deleted channels leave their zones, deleted contacts their TG lists and channels, as one by
  one ([#1](https://github.com/va3bpf/opendmr-cps/issues/1)).

## 0.8.2 (2026-11-18)

- Satellites: the common satellites are now your own list. Add a satellite to it or update it with its frequencies
  (and its TLE when no orbit file has it, e.g. a new satellite with a temporary number), remove one, make a new
  satellite, export the list as a file to share and import one; "Back to the CPS list" undoes it. The list is kept in
  the browser.

## 0.8.1 (2026-11-18)

- DMR IDs: the ContactLists list on GitHub the CPS downloaded is gone (404). The button now downloads radioid.net's
  user.csv (some 17 MB) in the browser, to be opened with "Open a CSV file": radioid.net lets no page read it
  directly. "Download and write" is gone with it ([#5](https://github.com/va3bpf/opendmr-cps/issues/5)).
- Channels and CSV import: the airband (108 - 136.9975 MHz, receive only, OpenDMR 0.4.0 and later) is accepted
  ([#3](https://github.com/va3bpf/opendmr-cps/issues/3)).

## 0.8.0 (2026-11-17)

- NXDN channels (firmware with NXDN, opendmr_mode 0xA5): the mode in the channel and VFO editors, the CSV files
  (Channel Type `NXDN`); a channel's RAN (0 - 63, 0: receive any), its contact and TG list.
- General: the radio's NXDN ID (1 - 65535, a custom data block "DT" 6); empty: the DMR ID.
- Debug page: the radio's receive log (a test firmware with the receive log, e.g. 0.4.1-debug; not in the released
  firmware yet): turn it on or off, see its state, export it as one .rxlog file (only what was recorded: no empty
  flash) to send for an analysis of lost DMR frames, clear it.
- The old-format DMR ID database (for a firmware before 0.4.0) ends below the receive log area (4 MB in the window).

## 0.7.0 (2026-11-16)

- CSV import / export in the OpenGD77 CPS's format (its File > CSV: Channels.csv, Zones.csv, Contacts.csv,
  TG_Lists.csv, APRS.csv, the same columns and values), so its files import as they are and a channel list from another
  CPS can be edited into them; OpenDMR's settings in columns added at the end (NAC, Step, Force DMO) and Channel Type
  values AM, USB, LSB, P25. Export: one zip of the files; import: the zip or any of the CSV files (UTF-8 or GBK, comma,
  semicolon or tab), Replace or Append as in the OpenGD77 CPS, references by name, nothing changed on an error (each
  listed with its line) (docs/csv.en.md).
- APRS page: the 8 APRS configurations (name, SSID, path, icon, comment, fixed position and ambiguity, beacon Tx
  frequency, Transmit QSY, 300 / 1200 baud); a channel's APRS configuration, place and talker alias Tx in its editor.
  A "?" after an item shows its help in a bubble.
- Scan lockouts page: the VFO frequencies locked out of the scans for good, and the channels with a scan skip flag.
- Faster cable: the codeplug is read packed (firmware 0.4.0 and later; 188 KB in about 1 s instead of 17 - 19 s),
  only the changed sectors are read back before a write, and the cable speed is found in about half a second (the
  speed of each kind of cable remembered).

## 0.6.0 (2026-11-15)

- DMR IDs in OpenDMR's own format (firmware 0.4.0 and later): callsign, name, city, state and country of every ID,
  RadioID's whole list in about 3.5 MB (the same bytes as the firmware's tools/ids/id_db.py). From ContactLists the
  first name is kept and the country code becomes its name. The cable goes up to 750000 baud while it writes, each
  sector's CRC is compared first and only the changed ones are written: about 3 minutes the first time, some seconds
  when little changed. A radio with an older firmware still gets the OpenGD77 format (16 characters, its CPS's
  defaults); the characters and city options are gone from the page.

## 0.5.0 (2026-11-13)

- DMR IDs: the radio shows a DMR caller's callsign and name from this database. Download the list the OpenGD77 CPS
  uses (ContactLists on GitHub) or open a CSV (that one, or radioid.net's user.csv); keep only the IDs of some
  countries (their prefixes), 8 to 31 characters each (all the radio shows), the city if wanted;
  the page shows how many fit, the size and the write time, and the text as the radio shows it. Written as the
  OpenGD77 CPS writes it (the same bytes, at 0x50000 and 0xD8000); needs an OpenDMR firmware after 0.3.1, which finds
  it there. Not part of the codeplug file.

## 0.4.0 (2026-11-12)

- P25 channels and VFOs (firmware with P25): the mode P25, its NAC (12 bits in hex, 293 by default, F7E receives any)
  in place of the colour code and timeslot; the contact and TG list as for DMR. Stored as the firmware does: a digital
  channel with byte 37 = 0xA4, the NAC in bytes 44 (low 8 bits) and 42 (high 4, tagged 0xA0). The OpenGD77 CPS shows
  such a channel as DMR.
- Power levels of the firmware after 0.2.0: 50mW, 500mW, 1W, 2W, 3W, 4W, 5W, 7W, 10W, +W- (1W / 4W / 10W the stock
  Low / Middle / High; the same codeplug byte was named 50mW - 5W before). VFO A / B have their own power; Radio
  settings has the default power, which a new channel starts with, and a button to apply it to every channel and VFO.
  The unused power class (5W / 10W) setting is gone. A VFO not valid in the file (a new codeplug) is a plain default
  one, not Rx only with VOX and a 3825 s TOT.
- `opendmr-cps.html`: the whole CPS in one file, opened by double-clicking it (made by `release.py`: minified and packed, 44 KB); `start.bat` starts
  serve.py and opens the page. Opening `index.html` from disk now says how to open it instead.

## 0.3.0 (2026-11-10)

- Satellites, simpler: one table of all the amateur satellites (the common ones first, frequencies known); tick one to
  put it in the radio, click one to see or edit it (an unticked one too: its edits go in with it). Select all the
  common ones; Update fetches the list and the orbits again; a search.
- Orbits come by themselves: when the page opens and again before writing, from AMSAT (through serve.py), else
  CelesTrak, else the TLE API. Old or missing orbits are named; reading a radio whose orbits are over 14 days old says so.
- 18 common satellites (AMSAT's FM list): ISS, SO-50, AO-91, AO-123, PO-101, IO-86, LilacSat, AO-27, SONATE-2,
  TEVEL2-1 to 9. The ISS preset fixed: its FM repeater is 145.990 up (67 Hz) / 437.800 down.
- serve.py: serves the page and fetches AMSAT's orbit file for it (`py serve.py`).

## 0.2.0 (2026-11-10)

- Satellites: up to 25 (the radio's limit), with name, voice / APRS / other frequencies, CTCSS and arm tone, and the
  orbit (TLE). Presets for the FM satellites and the ISS; "Update orbits" fetches the TLEs from CelesTrak (one at a
  time, a failed one retried, the reason shown), or paste TLE text. Adding presets fetches their orbits; writing
  warns about satellites without one. Only the satellite block of the custom data is written.
- The radio's firmware version (status bar, General page).

## 0.1.0 (2026-11-10)

First version.

- Channels (FM, DMR, AM, USB, LSB), zones, contacts, TG lists, the two VFOs, callsign and DMR ID.
- The radio's own menu settings: general, radio, display, sound, APRS (OpenGD77 CPS can't edit them).
- Names in GB2312, as the radio shows them: Chinese names work.
- Read / write the radio over Web Serial (Chrome, Edge). A write changes only the codeplug's ranges (and the
  settings when they were edited), and only the 4 KB sectors that differ; the radio restarts to load it.
- Codeplug files of its own (`.opendmr`).
- Chinese / English interface.
