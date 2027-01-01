# Pascal CPS

[English](README.en.md) · **Español**

![Inicio de Pascal CPS: el retrato de Pascal, HJ6MVV y el Baofeng DM-32](docs/img/inicio.png)

Pascal CPS es el programa para configurar el **Baofeng DM-32 / DM-32UV** con el firmware
[Pascal](https://github.com/vargasmiguel/OpenDMR/tree/complementos). Se abre en el navegador, sin instalar nada: programa
los canales, instala el firmware y los complementos, y hace la copia de seguridad de la radio.

Es la versión de HJ6MVV de [OpenDMR CPS](https://github.com/va3bpf/opendmr-cps), de VA3BPF. También parte de la versión
Peperina, de LU8HPA (Pablo). Pascal es el Boston terrier que le da nombre.

Versión actual: **0.22.0-pascal** ([cambios, en inglés](CHANGELOG.md)).

## Cómo se usa

1. Descarga y descomprime [OpenDMR-Complementos.zip](https://github.com/vargasmiguel/OpenDMR/releases/latest/download/OpenDMR-Complementos.zip):
   trae este CPS, el firmware, los complementos y el español. Abre `opendmr-cps.html` con **Chrome o Edge**. Safari y
   Firefox no sirven.
2. Enciende la radio, conecta el cable de programación, pulsa **Abrir** y luego **Conectar**, y elige el puerto del cable.
3. **Antes de instalar nada, haz la copia de seguridad**: **Flasher → Copias y restaurar**, las dos memorias. Guarda esos
   dos archivos.
4. **Leer de la radio**, cambia lo que quieras y **Escribir en la radio**. La radio se reinicia al terminar.

## Qué hace

![La página Canales, con canales de ejemplo](docs/img/canales.png)

- **Canales** (FM, DMR, P25, NXDN, M17, YSF, D-STAR, AM, USB, LSB y TETRA, este solo recepción), zonas, contactos, listas TG,
  VFO A y B, indicativo y DMR ID.
- **APRS**: las configuraciones, con el símbolo elegido de una lista.
- **Ajustes de radio**: los del menú de la radio. Potencia de 50 mW a 10 W, propia para cada canal y VFO.
- **Satélites**: marca uno para llevarlo en la radio. Las órbitas se descargan solas (AMSAT o CelesTrak).
- **IDs DMR**: la base de datos de radioid.net, por países, para ver el indicativo y el nombre de quien llama.
- **Mensajes**: edita los textos rápidos y lee, borra o exporta los recibidos y los enviados.
- **SSTV**: carga en la radio tu propia imagen para enviarla y guarda en el computador las recibidas. Necesita el
  complemento SSTV.
- **CSV**: importa y exporta en el formato del CPS de OpenGD77 ([cómo](docs/csv.md)).
- **Idiomas**: escribe en la radio el español para sus menús. Viene con el paquete.
- Interfaz en español e inglés, con aspecto claro u oscuro.

Escribir en la radio solo cambia lo que editaste. Los demás ajustes quedan como están.

### Complementos

![La página Complementos, con los diez complementos](docs/img/complementos.png)

Satélites, SSTV, TETRA, ACARS, hotspot, juegos y otros. Marca los que quieras tener: la página muestra el espacio que ocupan,
y un solo botón actualiza el firmware y los instala o los quita.

El CPS descarga solo la última versión publicada (firmware, complementos y español) de la rama
[`publicado`](https://github.com/vargasmiguel/OpenDMR/tree/publicado) del firmware, y comprueba cada archivo con su SHA-256. Sin
internet, usa **Elegir carpeta…** con el paquete completo ya descargado y descomprimido.

### Temas

![La página Temas, con Pascal Noche](docs/img/temas.png)

**Pascal Noche** y **Pascal Día** son los temas de fábrica. Puedes cambiar los colores de cualquiera, ocultarlo o crear los
tuyos, hasta ocho, y ver cómo quedan en las pantallas de la radio.

## Flasher y copias de seguridad

La página **Flasher** usa el puerto conectado y el mismo paquete: la última versión publicada o una carpeta. De ahí salen el firmware (`opendmr.bin`),
sus datos (`opendmr_data.bin`) y los dos programas que carga en la RAM de la radio (`updater.bin` y `dumper.bin`), así que
siempre son de la misma versión. También acepta las carpetas de OpenDMR y de Peperina.

- **Actualizar**: escribe por el cable solo los sectores que cambian, sin el modo de actualización PTT + SK1.
- **Instalar en una radio original**: por el bootloader del chip, apagando y encendiendo la radio.
- **Copias y restaurar**: la memoria de programa (1 MB) y la de datos (16 MB, con la calibración de fábrica de esa radio).
  Cada copia se compara con la radio, sector por sector. Escribir la copia del programa original devuelve la radio al firmware
  de fábrica. La de datos solo se escribe si su calibración es la de la misma radio.

De la memoria de programa solo se escribe la zona del firmware (desde 0xC000). El bootloader, que está debajo, no se toca. La
pantalla de la radio y el registro de la página muestran cada paso, y el registro se puede guardar.

## Para desarrollar

El código está en `index.html`, `css/` y `js/`. Ábrelo con `py serve.py` en `http://localhost:8000` (en Windows, doble clic en
`start.bat`): el navegador no carga módulos de JavaScript desde un archivo del disco. Así también se descargan las órbitas de
AMSAT.

- `py release.py` hace `opendmr-cps.html`, todo en un archivo. Ejecútalo después de cada cambio. Antes necesita
  `py -m pip install rjsmin rcssmin minify-html zopfli`.
- `py build.py` hace `opendmr-cps-debug.html`, legible, para depurar.
- Las pruebas no necesitan radio, solo Node 18 o posterior: [tools/web/tests](tools/web/tests/README.md), en inglés.
- Los textos están en `js/lang/`: un archivo por idioma.

## Licencia

Ver [LICENSE](LICENSE), en inglés: libre para usar y modificar, **solo para uso no comercial**. Los dibujos de letras y la
tipografía tienen la suya en [css/FONTS.txt](css/FONTS.txt).
