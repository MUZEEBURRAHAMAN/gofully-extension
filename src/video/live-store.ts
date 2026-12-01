// Crash-safe recording. While a recording runs, every chunk MediaRecorder hands over is also
// written to IndexedDB, with a heartbeat on the session. If the tab crashes, is closed or the
// browser quits before Stop, the chunks are still on disk and the next recorder or Studio
// visit offers to recover them. A clean Stop or Discard deletes them.
//
// This is its own database so the recordings database (and its version) stays untouched.

import { saveRecording, recordingTitle, type RecordingMode } from "./recordings-db";

export type Track = "screen" | "camera";

export interface LiveSession {
  id: string;
  mode: RecordingMode;
  startedAt: number;
  /** Recorded time so far (pauses excluded), updated with every chunk. */
  activeMs: number;
  /** Last time a chunk arrived. A session older than STALE_MS with no Stop is an orphan. */
  beat: number;
  width: number;
  height: number;
  screenType: string;
  cameraType: string;
  hasAudio: boolean;
}

interface Chunk { key: [string, Track, number]; data: Blob }

const DB = "gofully-video-live";
const SESSIONS = "sessions";
const CHUNKS = "chunks";
/** Chunks arrive every second; a session silent for this long has lost its recorder. */
export const STALE_MS = 6000;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(SESSIONS)) db.createObjectStore(SESSIONS, { keyPath: "id" });
      if (!db.objectStoreNames.contains(CHUNKS)) db.createObjectStore(CHUNKS, { keyPath: "key" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(stores: string[], mode: IDBTransactionMode, fn: (t: IDBTransaction) => T): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const t = db.transaction(stores, mode);
    const out = fn(t);
    t.oncomplete = () => { db.close(); resolve(out); };
    t.onerror = () => { db.close(); reject(t.error); };
    t.onabort = () => { db.close(); reject(t.error); };
  });
}

const get = <T>(req: IDBRequest<T>) => new Promise<T>((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });

/** One recording in progress. Writes are queued so chunks land in order and never block the recorder. */
export class LiveRecording {
  private queue: Promise<unknown> = Promise.resolve();
  private seq: Record<Track, number> = { screen: 0, camera: 0 };
  private failed = false;

  constructor(readonly session: LiveSession) {
    this.enqueue(() => tx([SESSIONS], "readwrite", (t) => t.objectStore(SESSIONS).put(session)));
  }

  /** Store one chunk and refresh the heartbeat with the recorded time so far. */
  add(track: Track, data: Blob, activeMs: number): void {
    const seq = this.seq[track]++;
    this.session.activeMs = activeMs;
    this.session.beat = Date.now();
    const s = { ...this.session };
    this.enqueue(() => tx([SESSIONS, CHUNKS], "readwrite", (t) => {
      t.objectStore(CHUNKS).put({ key: [s.id, track, seq], data } satisfies Chunk);
      t.objectStore(SESSIONS).put(s);
    }));
  }

  /** The recording was saved or thrown away: its backup is no longer needed. */
  async end(): Promise<void> {
    await this.queue;
    await discardSession(this.session.id);
  }

  private enqueue(job: () => Promise<unknown>): void {
    // A full disk or a blocked database must never stop the recording itself.
    this.queue = this.queue.then(job).catch(() => { this.failed = true; });
  }

  get backupFailed(): boolean { return this.failed; }
}

/** Sessions whose recorder stopped sending chunks without a Stop or Discard. */
export async function orphanedSessions(now = Date.now()): Promise<LiveSession[]> {
  try {
    const all = await tx([SESSIONS], "readonly", (t) => get(t.objectStore(SESSIONS).getAll() as IDBRequest<LiveSession[]>));
    return (await all).filter((s) => now - s.beat > STALE_MS).sort((a, b) => b.startedAt - a.startedAt);
  } catch {
    return [];
  }
}

async function chunksOf(id: string, track: Track): Promise<Blob[]> {
  const range = IDBKeyRange.bound([id, track, 0], [id, track, Number.MAX_SAFE_INTEGER]);
  const rows = await tx([CHUNKS], "readonly", (t) => get(t.objectStore(CHUNKS).getAll(range) as IDBRequest<Chunk[]>));
  return (await rows).map((r) => r.data);
}

/** Turn an orphaned session into a normal recording. Returns its id, or null if nothing was kept. */
export async function recoverSession(s: LiveSession): Promise<string | null> {
  const [screen, camera] = await Promise.all([chunksOf(s.id, "screen"), chunksOf(s.id, "camera")]);
  if (!screen.length && !camera.length) { await discardSession(s.id); return null; }
  await saveRecording({
    id: s.id,
    createdAt: s.startedAt,
    duration: s.activeMs / 1000,
    width: s.width,
    height: s.height,
    mode: s.mode,
    title: recordingTitle(s.startedAt).replace(/^Recording/, "Recovered recording"),
    screen: screen.length ? new Blob(screen, { type: s.screenType || "video/webm" }) : null,
    camera: camera.length ? new Blob(camera, { type: s.cameraType || "video/webm" }) : null,
    hasAudio: s.hasAudio,
  });
  await discardSession(s.id);
  return s.id;
}

export async function discardSession(id: string): Promise<void> {
  const range = IDBKeyRange.bound([id, "", 0], [id, "￿", Number.MAX_SAFE_INTEGER]);
  await tx([SESSIONS, CHUNKS], "readwrite", (t) => {
    t.objectStore(CHUNKS).delete(range);
    t.objectStore(SESSIONS).delete(id);
  });
}
