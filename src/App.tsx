import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Sidebar } from "./components/Sidebar";
import { NoteList } from "./components/NoteList";
import { EditorPane } from "./components/EditorPane";
import { ErrorToast } from "./components/ErrorToast";
import { listNotes, requestPersistentStorage, type Note } from "./db";

const SIDEBAR_KEY = "quicknotes-sidebar";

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
  const [error, setError] = useState<string | null>(null);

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
        count={notes.length}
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
        </div>
        <EditorPane />
      </main>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-80 max-w-[85vw] flex-col bg-bg shadow-xl">
            <Sidebar mode="drawer" onClose={() => setDrawerOpen(false)} className="w-full" />
            <NoteList count={notes.length} className="flex-1 border-t border-line" />
          </div>
        </div>
      )}

      {error && <ErrorToast message={error} onDismiss={() => setError(null)} />}
    </div>
  );
}

export default App;
