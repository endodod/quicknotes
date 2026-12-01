import { NotebookPen, PanelLeftOpen, Plus } from "lucide-react";
import type { Note } from "../db";
import { formatUpdated, notePreview, noteTitle } from "../notes";

type Props = {
  notes: Note[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onOpenSidebar?: () => void;
  className?: string;
};

export function NoteList({ notes, selectedId, onSelect, onNew, onOpenSidebar, className = "" }: Props) {
  return (
    <section className={`flex min-h-0 flex-col ${className}`}>
      <div className="flex items-center gap-2 border-b border-line px-3 py-2">
        {onOpenSidebar && (
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="rounded-md p-1 text-muted hover:bg-hover hover:text-fg"
          >
            <PanelLeftOpen size={16} />
          </button>
        )}
        <h2 className="text-sm font-semibold">All notes</h2>
        <span className="text-xs text-muted">{notes.length}</span>
        <button
          type="button"
          onClick={onNew}
          aria-label="New note"
          title="New note (Alt+N)"
          className="ml-auto rounded-md p-1 text-muted hover:bg-hover hover:text-fg"
        >
          <Plus size={16} />
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
          <NotebookPen size={28} className="text-muted" />
          <p className="text-sm font-medium">No notes yet</p>
          <p className="text-xs text-muted">Create one with the + button or Alt+N.</p>
        </div>
      ) : (
        <ul className="flex-1 overflow-y-auto p-1.5">
          {notes.map((note) => {
            const selected = note.id === selectedId;
            const preview = notePreview(note.content);
            return (
              <li key={note.id}>
                <button
                  type="button"
                  onClick={() => onSelect(note.id)}
                  aria-current={selected ? "true" : undefined}
                  className={`flex w-full flex-col gap-0.5 rounded-md px-3 py-2 text-left ${
                    selected ? "bg-hover" : "hover:bg-hover/60"
                  }`}
                >
                  <span className="truncate text-sm font-medium">{noteTitle(note.content)}</span>
                  <span className="flex gap-2 text-xs text-muted">
                    <span className="shrink-0">{formatUpdated(note.updatedAt)}</span>
                    {preview && <span className="truncate">{preview}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
