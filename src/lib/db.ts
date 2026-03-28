import { Thought, ThoughtAction } from "@/types/thought";

const DB_NAME = "trait-of-thought";
const DB_VERSION = 1;
const THOUGHTS_STORE = "thoughts";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(THOUGHTS_STORE)) {
        const store = db.createObjectStore(THOUGHTS_STORE, { keyPath: "id" });
        store.createIndex("createdAt", "createdAt", { unique: false });
        store.createIndex("synced", "synced", { unique: false });
        store.createIndex("category", "category", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveThought(thought: Thought): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(THOUGHTS_STORE, "readwrite");
    tx.objectStore(THOUGHTS_STORE).put(thought);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getThought(id: string): Promise<Thought | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(THOUGHTS_STORE, "readonly");
    const request = tx.objectStore(THOUGHTS_STORE).get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllThoughts(): Promise<Thought[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(THOUGHTS_STORE, "readonly");
    const store = tx.objectStore(THOUGHTS_STORE);
    const index = store.index("createdAt");
    const request = index.getAll();
    request.onsuccess = () => {
      const results = request.result as Thought[];
      results.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      resolve(results);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function getUnsyncedThoughts(): Promise<Thought[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(THOUGHTS_STORE, "readonly");
    const store = tx.objectStore(THOUGHTS_STORE);
    const index = store.index("synced");
    const request = index.getAll();
    // Filter unsynced in memory since IDB index doesn't support boolean keys well
    request.onsuccess = () => resolve((request.result as Thought[]).filter(t => !t.synced));
    request.onerror = () => reject(request.error);
  });
}

export async function deleteThought(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(THOUGHTS_STORE, "readwrite");
    tx.objectStore(THOUGHTS_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function updateThoughtAction(
  thoughtId: string,
  actionId: string,
  completed: boolean
): Promise<void> {
  const thought = await getThought(thoughtId);
  if (!thought) return;

  thought.actions = thought.actions.map((a: ThoughtAction) =>
    a.id === actionId ? { ...a, completed } : a
  );
  thought.updatedAt = new Date().toISOString();
  await saveThought(thought);
}

export async function searchThoughts(query: string): Promise<Thought[]> {
  const all = await getAllThoughts();
  const q = query.toLowerCase();
  return all.filter(
    (t) =>
      t.rawText.toLowerCase().includes(q) ||
      t.cleanedText.toLowerCase().includes(q) ||
      t.tags.some((tag) => tag.toLowerCase().includes(q))
  );
}
