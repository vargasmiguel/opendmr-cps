// The last published package, read from the `publicado` branch of the firmware's repository: the browser may read files
// there (raw.githubusercontent.com allows any page, one opened from the disk too), which GitHub does not allow for the
// zip of a release. paquete.json names the package's folder and its files, each with its size and SHA-256.

export const LATEST_URL = 'https://raw.githubusercontent.com/vargasmiguel/OpenDMR/publicado/';
export const PACKAGE_ZIP = 'https://github.com/vargasmiguel/OpenDMR/releases/latest/download/OpenDMR-Complementos.zip';

const FORMAT = 1;
const MAX_FILES = 200;
const MAX_BYTES = 32 << 20; // the whole package: about 1 MB today
const TIMEOUT_MS = 60000;
const PLAIN = /^[\w-][\w.-]*(\/[\w-][\w.-]*)*$/; // a relative path, no "..", no URL

// why: 'latestOffline' (no answer), 'latestNone' (nothing published there), 'latestBad' (not what the list says)
export class LatestError extends Error {
    constructor(why, detail = '') {
        super(detail || why);
        this.why = why;
    }
}

async function get(url, cache) {
    let r;
    let body;
    try {
        r = await fetch(url, {cache, credentials: 'omit', referrerPolicy: 'no-referrer',
            signal: AbortSignal.timeout(TIMEOUT_MS)});
        body = r.ok ? new Uint8Array(await r.arrayBuffer()) : null;
    } catch (e) {
        throw new LatestError('latestOffline', e.message);
    }
    if (!body) {
        throw new LatestError(r.status === 404 ? 'latestNone' : 'latestOffline', `${r.status}`);
    }
    return body;
}

async function sha256(bytes) {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    return Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('');
}

function checkList(bytes) {
    let list;
    try {
        list = JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) {
        throw new LatestError('latestBad', 'paquete.json');
    }
    const files = Array.isArray(list?.archivos) ? list.archivos : [];
    const good = list?.formato === FORMAT && /^[\w-][\w.-]*$/.test(list.carpeta) && files.length > 0 &&
        files.length <= MAX_FILES && files.every((f) => PLAIN.test(f?.ruta) && Number.isInteger(f.bytes) &&
            f.bytes >= 0 && /^[0-9a-f]{64}$/.test(f.sha256)) && files.reduce((n, f) => n + f.bytes, 0) <= MAX_BYTES;
    if (!good) {
        throw new LatestError('latestBad', 'paquete.json');
    }
    return {folder: list.carpeta, files};
}

// The package's files, as setRelease() takes them ([{path, data}]). All of them or a LatestError: never half a package,
// nor a file that is not the one listed. onProgress(done, total): bytes
export async function fetchLatest(onProgress = () => {}, base = LATEST_URL) {
    const {folder, files} = checkList(await get(base + 'paquete.json', 'no-store'));
    const total = files.reduce((n, f) => n + f.bytes, 0);
    let done = 0;
    onProgress(done, total);
    return Promise.all(files.map(async (f) => {
        const path = `${folder}/${f.ruta}`;
        const data = await get(base + path, 'no-cache');
        if (data.length !== f.bytes || await sha256(data) !== f.sha256) {
            throw new LatestError('latestBad', f.ruta);
        }
        done += data.length;
        onProgress(done, total);
        return {path, data};
    }));
}
