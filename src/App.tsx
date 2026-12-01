import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, Plus } from "lucide-react";
import { Sidebar } from "./components/Sidebar";
import { NoteList } from "./components/NoteList";
import { EditorPane } from "./components/EditorPane";
import { ErrorToast } from "./components/ErrorToast";
import { createNote, deleteNote, listNotes, requestPersistentStorage, updateNote, type Note } from "./db";
import { noteTitle } from "./notes";

const SIDEBAR_KEY = "quicknotes-sidebar";
const SAVE_DELAY = 500;

function readSidebarOpen() {
  try {
    return localStorage.getItem(SIDEBAR_KEY) !== "closed";
  } catch {
    return true;
  }
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(readSidebarOpen);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [unsaved, setUnsaved] = useState<ReadonlySet<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const pendingContent = useRef(new Map<string, string>());
  const saveTimers = useRef(new Map<string, number>());

  const markUnsaved = useCallback((id: string, value: boolean) => {
    setUnsaved((prev) => {
      if (prev.has(id) === value) return prev;
      const next = new Set(prev);
      if (value) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const cancelSave = useCallback((id: string) => {
    clearTimeout(saveTimers.current.get(id));
    saveTimers.current.delete(id);
    pendingContent.current.delete(id);
  }, []);

  const save = useCallback(
    async (id: string) => {
      const content = pendingContent.current.get(id);
      cancelSave(id);
      if (content === undefined) return;
      try {
        await updateNote(id, content);
      } catch (err) {
        console.error(err);
        setError("Couldn't save your note. Your latest changes may be lost.");
      }
      if (!pendingContent.current.has(id)) markUnsaved(id, false);
    },
    [cancelSave, markUnsaved],
  );

  useEffect(() => {
    listNotes()
      .then(setNotes)
      .catch((err) => {
        console.error(err);
        setError("Couldn't load your notes. Your browser may be blocking storage, for example in a private window.");
      });
    requestPersistentStorage().catch(() => {
      // not supported or denied; notes still work, they just aren't protected from eviction
    });
  }, []);

  useEffect(() => {
    const flush = () => {
      for (const id of [...pendingContent.current.keys()]) void save(id);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [save]);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, sidebarOpen ? "open" : "closed");
    } catch {
      // ignore, the state just won't be remembered
    }
  }, [sidebarOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const handleNew = useCallback(async () => {
    try {
      const note = await createNote();
      setNotes((prev) => [note, ...prev]);
      setSelectedId(note.id);
      setFocusId(note.id);
      setDrawerOpen(false);
    } catch (err) {
      console.error(err);
      setError("Couldn't create a new note.");
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === "KeyN") {
        e.preventDefault();
        void handleNew();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleNew]);

  function handleSelect(id: string) {
    setSelectedId(id);
    setFocusId(null);
    setDrawerOpen(false);
  }

  function handleChange(id: string, content: string) {
    setNotes((prev) => {
      const note = prev.find((n) => n.id === id);
      if (!note) return prev;
      return [{ ...note, content, updatedAt: Date.now() }, ...prev.filter((n) => n.id !== id)];
    });
    pendingContent.current.set(id, content);
    markUnsaved(id, true);
    clearTimeout(saveTimers.current.get(id));
    saveTimers.current.set(id, window.setTimeout(() => void save(id), SAVE_DELAY));
  }

  async function handleDelete(note: Note) {
    if (!window.confirm(`Delete "${noteTitle(note.content)}"? This can't be undone.`)) return;
    cancelSave(note.id);
    markUnsaved(note.id, false);
    try {
      await deleteNote(note.id);
      setNotes((prev) => prev.filter((n) => n.id !== note.id));
      setSelectedId((current) => (current === note.id ? null : current));
    } catch (err) {
      console.error(err);
      setError("Couldn't delete the note.");
    }
  }

  const selected = notes.find((n) => n.id === selectedId);
  const listProps = { notes, selectedId, onSelect: handleSelect, onNew: () => void handleNew() };

  return (
    <div className="flex h-screen overflow-hidden">
      {sidebarOpen && (
        <Sidebar
          mode="panel"
          onClose={() => setSidebarOpen(false)}
          className="hidden border-r border-line md:flex"
        />
      )}
      <NoteList
        {...listProps}
        onOpenSidebar={sidebarOpen ? undefined : () => setSidebarOpen(true)}
        className="hidden w-72 shrink-0 border-r border-line md:flex"
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-line px-2 py-2 md:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="rounded-md p-1 text-muted hover:bg-hover hover:text-fg"
          >
            <Menu size={18} />
          </button>
          <span className="text-sm font-semibold">QuickNotes</span>
          <button
            type="button"
            onClick={() => void handleNew()}
            aria-label="New note"
            className="ml-auto rounded-md p-1 text-muted hover:bg-hover hover:text-fg"
          >
            <Plus size={18} />
          </button>
        </div>
        <EditorPane
          note={selected}
          saving={selected ? unsaved.has(selected.id) : false}
          autoFocus={selected?.id === focusId}
          onChange={(content) => selected && handleChange(selected.id, content)}
          onDelete={() => selected && void handleDelete(selected)}
        />
      </main>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-80 max-w-[85vw] flex-col bg-bg shadow-xl">
            <Sidebar mode="drawer" onClose={() => setDrawerOpen(false)} className="w-full" />
            <NoteList {...listProps} className="flex-1 border-t border-line" />
          </div>
        </div>
      )}

      {error && <ErrorToast message={error} onDismiss={() => setError(null)} />}
    </div>
  );
}

export default App;
