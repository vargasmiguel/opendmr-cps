# Pascal CPS

**English** · [Español](README.md)

![The Pascal CPS start page: Pascal's portrait, HJ6MVV and the Baofeng DM-32](docs/img/start.png)

Pascal CPS sets up the **Baofeng DM-32 / DM-32UV** running the
[Pascal](https://github.com/vargasmiguel/OpenDMR/tree/complementos) firmware. It opens in the browser, with nothing to
install: it programs the channels, installs the firmware and its add-ons, and backs the radio up.

It is HJ6MVV's version of [OpenDMR CPS](https://github.com/va3bpf/opendmr-cps), by VA3BPF. It also builds on the Peperina
version, by LU8HPA (Pablo). Pascal is the Boston terrier it is named after.

Current version: **0.22.0-pascal** ([changelog](CHANGELOG.md)).

## Use

1. Download and unzip [OpenDMR-Complementos.zip](https://github.com/vargasmiguel/OpenDMR/releases/latest/download/OpenDMR-Complementos.zip):
   it has this CPS, the firmware, the add-ons and the Spanish menus. Open `opendmr-cps.html` in **Chrome or Edge**. Safari
   and Firefox do not work.
2. Switch the radio on, plug in the programming cable, click **Open** and then **Connect**, and pick the cable's port.
3. **Back the radio up before installing anything**: **Flasher → Backup and restore**, both memories. Keep those two files.
4. **Read radio**, change what you want, then **Write radio**. The radio restarts when it is done.

## Features

![The Channels page, with example channels](docs/img/channels.png)

- **Channels** (FM, DMR, P25, NXDN, M17, YSF, D-STAR, AM, USB, LSB, and TETRA to receive only), zones, contacts, TG lists,
  VFO A and B, callsign and DMR ID.
- **APRS**: the configurations, with the symbol picked from a list.
- **Radio settings**: the ones in the radio's menus. Power from 50 mW to 10 W, each channel and VFO its own.
- **Satellites**: tick one to put it in the radio. The orbits are fetched by themselves (AMSAT or CelesTrak).
- **DMR IDs**: radioid.net's database, by country, to see callers' callsigns and names.
- **Messages**: edit the quick texts, and read, delete or export the inbox and the outbox.
- **SSTV**: puts your own picture in the radio to send it, and saves the received ones on the computer. Needs the SSTV
  add-on.
- **CSV**: import and export in the OpenGD77 CPS's format ([how](docs/csv.en.md)).
- **Languages**: write Spanish to the radio for its menus. It comes with the package.
- Interface in English and Spanish, light or dark.

A write changes only what you edited. The radio's other settings stay as they are.

### Add-ons

![The Add-ons page, with the ten add-ons](docs/img/add-ons.png)

Satellites, SSTV, TETRA, ACARS, hotspot, games and more. Tick the ones you want: the page shows the room they take, and one
button updates the firmware and installs or removes them.

The CPS downloads the last published version (firmware, add-ons and Spanish) by itself, from the firmware's
[`publicado`](https://github.com/vargasmiguel/OpenDMR/tree/publicado) branch, and checks each file against its SHA-256. Without
internet, use **Choose folder…** with the whole package, downloaded and unzipped before.

### Themes

![The Themes page, with Pascal Noche](docs/img/themes.png)

**Pascal Noche** (night) and **Pascal Día** (day) are the factory themes. Recolour or hide any of them, or make your own, up to
eight, and see them on the radio's screens.

## Flasher and backups

The **Flasher** page uses the connected port and the same package: the last published version or a folder. The firmware (`opendmr.bin`), its data
(`opendmr_data.bin`) and the two programs it loads into the radio's RAM (`updater.bin` and `dumper.bin`) all come from it, so
they always belong to the same version. It takes OpenDMR and Peperina folders too.

- **Update**: writes only the sectors that differ, over the cable, without the PTT + SK1 upgrade mode.
- **Install on a stock radio**: through the chip bootloader, switching the radio off and on.
- **Backup and restore**: the program flash (1 MB) and the data flash (16 MB, with that radio's factory calibration). Each
  backup is checked against the radio, sector by sector. Writing the stock program backup back returns the radio to the
  factory firmware. A data backup is only written when its calibration is the same radio's.

Only the firmware area of the program flash (0xC000 and up) is written. The bootloader below it is not touched. The radio's
screen and the page's log show each step, and the log can be saved.

## Development

The sources are `index.html`, `css/` and `js/`. Open them with `py serve.py` at `http://localhost:8000` (on Windows,
double-click `start.bat`): browsers do not load JavaScript modules from a file on disk. It also fetches AMSAT's orbits.

- `py release.py` makes `opendmr-cps.html`, everything in one file. Run it after each change. It needs
  `py -m pip install rjsmin rcssmin minify-html zopfli` first.
- `py build.py` makes `opendmr-cps-debug.html`, readable, to debug.
- The tests need no radio, only Node 18 or later: [tools/web/tests](tools/web/tests/README.md).
- The texts are in `js/lang/`: one file per language.

## Licence

See [LICENSE](LICENSE): free to use and change, **non-commercial use only**. The lettering and the typeface have theirs in
[css/FONTS.txt](css/FONTS.txt).
