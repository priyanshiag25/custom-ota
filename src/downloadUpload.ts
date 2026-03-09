import RNFS from 'react-native-fs';
import {Platform} from 'react-native';

const REMOTE_BUNDLE_URL = 'https://codepush-pri1234.web.app/index.android.bundle'; // <-- your CDN

const DIR = RNFS.DocumentDirectoryPath;
const STAGING_BUNDLE = `${DIR}/update/index.${Platform.OS}.bundle`;
const LIVE_BUNDLE = `${DIR}/bundle/index.${Platform.OS}.bundle`;
const BACKUP_BUNDLE = `${DIR}/backup/index.${Platform.OS}.bundle`;

const HASH_FILE = `${DIR}/bundle_hash.txt`;
const CRASH_MARKER = `${DIR}/crash_marker.txt`;
const UPDATE_MARKER = `${DIR}/update_applied_marker.txt`;

let foldersReady = false;

async function ensureFolders() {
  if (foldersReady) return;
  for (const f of ['update', 'backup', 'bundle']) {
    const p = `${DIR}/${f}`;
    if (!(await RNFS.exists(p))) await RNFS.mkdir(p);
  }
  foldersReady = true;
}

export const hasUpdateInStaging = () => RNFS.exists(STAGING_BUNDLE);
export const checkUpdateApplied = () => RNFS.exists(UPDATE_MARKER);
export const clearUpdateAppliedMarker = () =>
  RNFS.unlink(UPDATE_MARKER).catch(() => {});
export const setCrashMarker = () => RNFS.writeFile(CRASH_MARKER, 'crashed');
export const clearCrashMarker = () => RNFS.unlink(CRASH_MARKER).catch(() => {});

export const isUpdateAvailable = async () => {
  const remoteHash = await fetchETag();
  if (!remoteHash) return false;
  const localHashExists = await RNFS.exists(HASH_FILE);
  if (!localHashExists) return true;
  const localHash = await RNFS.readFile(HASH_FILE);
  return localHash !== remoteHash;
};

export async function downloadUpdate(
  onProgress?: (percent: number) => void, // 0-100 callback for UI
): Promise<void> {
  try {
    await ensureFolders();

    /* 1️⃣ — Check ETag to avoid needless download */
    const remoteHash = await fetchETag();
    if (!remoteHash) {
      return;
    }

    const localHash = (await RNFS.exists(HASH_FILE))
      ? await RNFS.readFile(HASH_FILE)
      : null;

    if (localHash === remoteHash) {
      return;
    }

    /* 2️⃣ — Stream to temp file with progress */
    const tempFile = `${STAGING_BUNDLE}.tmp`;
    if (await RNFS.exists(tempFile)) await RNFS.unlink(tempFile);

    const dl = RNFS.downloadFile({
      fromUrl: REMOTE_BUNDLE_URL,
      toFile: tempFile,
      headers: {'Cache-Control': 'no-cache'},
      progressInterval: 300, // report every ≈0.3 s
      progress: ({bytesWritten, contentLength}) => {
        if (!onProgress) return; // user didn’t supply a handler

        if (contentLength > 0) {
          // server sent Content-Length → we know real %
          const pct = Math.round((bytesWritten / contentLength) * 100);
          onProgress(pct);
        } else {
          // unknown size → emit a “fake” percentage that climbs to 99 %
          const pseudo = Math.min(99, Math.floor(bytesWritten / 20_000)); // tweak divisor
          onProgress(pseudo);
        }
      },
    });

    const {statusCode} = await dl.promise;
    if (statusCode !== 200) throw new Error(`HTTP ${statusCode}`);

    /* 3️⃣ — Move into staging & store hash */
    if (await RNFS.exists(STAGING_BUNDLE)) await RNFS.unlink(STAGING_BUNDLE);
    await RNFS.moveFile(tempFile, STAGING_BUNDLE);
    await RNFS.writeFile(HASH_FILE, remoteHash);
  } catch (err) {
    console.log('>>>>>>>>>', err);
  }
}

export async function promoteStagingToLive(): Promise<void> {
  if (!(await RNFS.exists(STAGING_BUNDLE))) {
    return;
  }

  // ① Backup current live
  if (await RNFS.exists(LIVE_BUNDLE)) {
    await RNFS.copyFile(LIVE_BUNDLE, BACKUP_BUNDLE);
    await RNFS.unlink(LIVE_BUNDLE);
  }

  // ② Move staging → live
  await RNFS.moveFile(STAGING_BUNDLE, LIVE_BUNDLE);
  await RNFS.writeFile(UPDATE_MARKER, 'done');

  // ③ Cleanup (ignore errors)
  RNFS.unlink(STAGING_BUNDLE).catch(() => {});
}

async function fetchETag(): Promise<string | null> {
  try {
    const res = await fetch(REMOTE_BUNDLE_URL, {
      method: 'HEAD',
      headers: {'Cache-Control': 'no-cache'},
    });
    return res.ok ? res.headers.get('ETag') : null;
  } catch {
    return null;
  }
}
