import Dexie, { type EntityTable } from "dexie";

export type Note = {
  id: string;
  content: string;
  createdAt: number;
  updatedAt: number;
};

const db = new Dexie("quicknotes") as Dexie & {
  notes: EntityTable<Note, "id">;
};

db.version(1).stores({
  notes: "id, updatedAt",
});

export function listNotes(): Promise<Note[]> {
  return db.notes.orderBy("updatedAt").reverse().toArray();
}

export function getNote(id: string): Promise<Note | undefined> {
  return db.notes.get(id);
}

export async function createNote(content = ""): Promise<Note> {
  const now = Date.now();
  const note: Note = { id: crypto.randomUUID(), content, createdAt: now, updatedAt: now };
  await db.notes.add(note);
  return note;
}

export function updateNote(id: string, content: string): Promise<Note> {
  return db.transaction("rw", db.notes, async () => {
    const note = await db.notes.get(id);
    if (!note) throw new Error("This note no longer exists.");
    const updated = { ...note, content, updatedAt: Date.now() };
    await db.notes.put(updated);
    return updated;
  });
}

export function deleteNote(id: string): Promise<void> {
  return db.notes.delete(id);
}

/** Asks the browser not to clear our data when disk space runs low. */
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}
