# Importar y exportar CSV

[English](csv.en.md) · **Español**

El formato es el de «File → CSV» del **CPS de OpenGD77**. Los archivos que exporta ese programa se importan tal cual, y una lista
de canales de otro CPS también, si la pasas a este formato con Excel o un editor de texto. Lo que OpenDMR tiene de más está en las
últimas columnas de Channels.csv y en más valores de Channel Type.

Los nombres de los archivos, de las columnas y de los valores van siempre en inglés, como aparecen aquí.

## Exportar

**Más → Exportar CSV** descarga un zip con:

| Archivo | Contenido |
| --- | --- |
| Channels.csv | Los canales, uno por fila |
| Zones.csv | Las zonas: Zone Name y, de Channel1 a Channel80, los nombres de los canales |
| Contacts.csv | Los contactos: Contact Name, ID, ID Type, TS Override |
| TG_Lists.csv | Las listas TG: TG List Name y, de Contact1 a Contact32, los nombres de los contactos (hasta Contact64 si la lista es más larga: la radio guarda 64) |
| APRS.csv | Las configuraciones APRS |

Los archivos van en UTF-8 con BOM, para que Excel muestre bien las tildes, y separados por comas.

## Importar

**Más → Importar CSV** acepta el zip, o uno o varios CSV a la vez. No hacen falta todos: basta, por ejemplo, con Channels.csv.

- La primera fila (los encabezados) dice qué archivo es. Las columnas se buscan por su nombre, sin importar mayúsculas ni
  espacios: **el orden da igual, una columna que falta toma el valor predeterminado y una desconocida se ignora**.
- Separador: coma, punto y coma (Excel en algunos países) o tabulador. Las frecuencias, con `.` o con `,`.
- Codificación: UTF-8 o GBK.
- Todo se relaciona por el **nombre**: el contacto, la lista TG y el APRS de un canal, los contactos de una lista TG y los canales
  de una zona. Si un nombre no se encuentra, la página avisa y lo deja vacío.
- Con un error, como una frecuencia fuera de las bandas de la radio, no cambia nada, y cada error aparece con su archivo y su
  línea. Los avisos, como un nombre recortado, no detienen la importación.
- DTMF.csv no se importa.

Hay dos formas, como en el CPS de OpenGD77:

- **Reemplazar** (Import en OpenGD77): cada lista de los archivos sustituye a la que había. Los números de canal son los de la
  columna Channel Number; si está vacía, van en orden. Las listas que no importas se quedan, y siguen a las nuevas por el nombre.
- **Añadir** (Append en OpenGD77): los canales se agregan después de los que hay, sin usar los números del archivo. Las zonas, los
  contactos, las listas TG y las configuraciones APRS con el mismo nombre se sustituyen; las demás se agregan.

## Columnas de Channels.csv

Las 28 primeras son las de OpenGD77. Las últimas son de OpenDMR.

| Columna | Valores |
| --- | --- |
| Channel Number | 1 – 1024 (solo al reemplazar) |
| Channel Name | 16 bytes como máximo; los caracteres que la radio no tiene (sin código GB2312) salen como ? |
| Channel Type | `Analogue` (FM), `Digital` (DMR); OpenDMR añade `AM`, `USB`, `LSB`, `P25`, `NXDN`, `M17`, `YSF`, `D-STAR`, `TETRA` (solo recepción) |
| Rx Frequency | MHz, `439.46250` |
| Tx Frequency | MHz; vacía: la de recepción |
| Bandwidth (kHz) | `12.5` o `25` (analógico) |
| Colour Code | 0 – 15 (DMR) |
| Timeslot | 1 o 2 (DMR) |
| Contact | El nombre de un contacto, o `None` |
| TG List | El nombre de una lista TG, o `None` |
| DMR ID | El DMR ID propio del canal, o `None` (el de la radio) |
| TS1_TA_Tx / TS2_TA_Tx ID | El talker alias que se envía: `Off`, `APRS`, `Text`, `APRS+Text` |
| RX Tone / TX Tone | `None`, CTCSS `88.5`, DCS `D023N` / `D023I` |
| Squelch | `Disabled` (el ajuste de la radio), `Open`, `0%` … `100%` (de 5 en 5), `Closed` |
| Power | `Master` (el ajuste de la radio), `P1` … `P9`, `-W+`; o los vatios: P1 = 50mW, P2 = 500mW, P3 = 1W, P4 = 2W, P5 = 3W, P6 = 4W, P7 = 5W, P8 = 7W, P9 = 10W |
| Rx Only, Zone Skip, All Skip | `Yes` / `No` |
| TOT | Límite de transmisión en segundos, de 15 en 15; 0: sin límite |
| VOX | `On` / `Off` |
| No Beep, No Eco | `Yes` / `No` |
| APRS | El nombre de una configuración APRS, o `None` |
| Latitude, Longitude | La posición del canal, en grados decimales (4 decimales); 0: ninguna |
| Use Location | `Yes` / `No` (la posición se usa para ordenar por distancia) |
| NAC | **OpenDMR**: el NAC de P25, 3 dígitos hexadecimales; vacía: 293 (F7E: recibe cualquier NAC) |
| Step (kHz) | **OpenDMR**: el paso, 2.5 / 5 / 6.25 / 10 / 12.5 / 25 / 30 / 50 |
| Force DMO | **OpenDMR**: DMR en modo directo forzado, `Yes` / `No` |
| RAN | **OpenDMR**: el RAN de NXDN, 0 - 63; vacía: 1 (0: recibe cualquier RAN) |
| CAN | **OpenDMR**: el número de acceso al canal de M17, 0 - 15; vacía: 0 (se transmite; al recibir no filtra) |
| DG-ID | **OpenDMR**: el DG-ID de YSF, 0 - 99; vacía: 0 (se transmite; al recibir no filtra) |
| P25 Trunk | **OpenDMR**: el canal P25 es el canal de control de un sistema troncalizado (Yes / No, vacía = No): la radio sigue los canales de voz que asigna y nunca transmite en él; vacía en los demás modos |
| D-STAR Repeater | **OpenDMR**: el canal D-STAR pasa por un repetidor o hotspot (Yes / No, vacía = No: simplex); el indicativo y el módulo del repetidor están en D-STAR, en la página General |

Las columnas de `Yes / No` también aceptan `True / False` y `1 / 0`.

## Columnas de APRS.csv

| Columna | Valores |
| --- | --- |
| APRS config Name | 8 caracteres como máximo (y 8 configuraciones como máximo) |
| SSID | 0 – 15 |
| Via1, Via2 | La ruta, `WIDE1`, 6 caracteres como máximo |
| Via1 SSID, Via2 SSID | 0 – 15 |
| Icon table | 0: principal `/`, 1: alternativa `\` |
| Icon | El código ASCII del símbolo menos 33 (`!` = 0) |
| Comment text | 24 caracteres como máximo (ASCII) |
| Ambiguity | Ambigüedad de la posición, 0 – 7 |
| Use position | `True`: la posición fija de abajo |
| Latitude, Longitude | Grados decimales |
| TX Frequency | La frecuencia en que se envía la baliza, en MHz; vacía: la del canal |
| Transmit QSY | `True`: la baliza anuncia la frecuencia de voz del canal |
| Baud rate setting | 0: 1200, 1: 300 |

## Ejemplo

Basta una hoja con unas pocas columnas:

```csv
Channel Name,Channel Type,Rx Frequency,Tx Frequency,RX Tone,TX Tone,Power
Repetidor,Analogue,439.46250,434.46250,88.5,88.5,P7
Simplex 1,Analogue,145.50000,,None,None,Master
BM 4600,Digital,439.12500,431.12500,,,P9
```

Guárdala como CSV y luego **Importar CSV → Añadir**.
