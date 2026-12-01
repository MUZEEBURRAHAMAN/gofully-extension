// Recordings live in IndexedDB on the user's device: the raw screen and camera tracks are
// kept separately so the studio can re-edit them later.

export type RecordingMode = "screen" | "screen-camera" | "camera";

/** What happened in a recorded tab: clicks, the cursor path and shortcut keys, in recording seconds,
 *  with positions as shares of the recorded frame. Only tab recordings have it. */
export interface RecEvents {
  clicks: { t: number; x: number; y: number }[];
  moves: [number, number, number][];
  keys: { t: number; label: string }[];
}

export interface Recording {
  id: string;
  createdAt: number;
  /** Seconds, measured by the recorder (MediaRecorder WebM files carry no duration). */
  duration: number;
  width: number;
  height: number;
  mode: RecordingMode;
  title: string;
  screen: Blob | null;
  camera: Blob | null;
  hasAudio: boolean;
  events?: RecEvents;
  /** Studio edits, saved as JSON. */
  project?: unknown;
}

const DB_NAME = "gofully-video";
const STORE = "recordings";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    // Resolve once the transaction has committed, not when the request succeeds: callers often
    // navigate straight after saving, and leaving the page aborts a transaction still in flight.
    tx.oncomplete = () => { db.close(); resolve(req.result); };
    tx.onerror = () => { db.close(); reject(tx.error ?? req.error); };
    tx.onabort = () => { db.close(); reject(tx.error ?? new Error("save aborted")); };
  });
}

export const saveRecording = (r: Recording) => run("readwrite", (s) => s.put(r));
export const getRecording = (id: string) => run<Recording | undefined>("readonly", (s) => s.get(id));
export const deleteRecording = (id: string) => run("readwrite", (s) => s.delete(id));

/** Every recording, newest first, without loading anything the list doesn't need twice. */
export async function listRecordings(): Promise<Recording[]> {
  const all = await run<Recording[]>("readonly", (s) => s.getAll());
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveProject(id: string, project: unknown): Promise<void> {
  const r = await getRecording(id);
  if (!r) return;
  r.project = project;
  await saveRecording(r);
}

/** Rename a recording (the Studio's title and the default file name of its exports). */
export async function renameRecording(id: string, title: string): Promise<void> {
  const r = await getRecording(id);
  if (!r) return;
  r.title = title;
  await saveRecording(r);
}

export function recordingTitle(ts: number): string {
  const d = new Date(ts);
  const date = d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  const time = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return `Recording · ${date} at ${time}`;
}

export function formatTime(sec: number, tenths = false): string {
  if (!isFinite(sec) || sec < 0) sec = 0;
  // Round before splitting, so 59.97 s reads 01:00.0 rather than 00:60.0.
  if (tenths) sec = Math.round(sec * 10) / 10;
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  const ss = tenths ? s.toFixed(1).padStart(4, "0") : String(Math.floor(s)).padStart(2, "0");
  return `${String(m).padStart(2, "0")}:${ss}`;
}
