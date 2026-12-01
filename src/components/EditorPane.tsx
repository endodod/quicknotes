import { FileText, Trash2 } from "lucide-react";
import type { Note } from "../db";
import { formatUpdated } from "../notes";
import { NoteEditor } from "./NoteEditor";

type Props = {
  note: Note | undefined;
  saving: boolean;
  autoFocus: boolean;
  onChange: (content: string) => void;
  onDelete: () => void;
};

export function EditorPane({ note, saving, autoFocus, onChange, onDelete }: Props) {
  if (!note) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
        <FileText size={32} className="text-muted" />
        <p className="text-sm font-medium">No note selected</p>
        <p className="text-xs text-muted">Pick a note from the list or create a new one.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2">
        <span className="text-xs text-muted" aria-live="polite">
          {saving ? "Saving…" : `Saved · ${formatUpdated(note.updatedAt)}`}
        </span>
        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete note"
          title="Delete note"
          className="rounded-md p-1 text-muted hover:bg-hover hover:text-red-600 dark:hover:text-red-400"
        >
          <Trash2 size={16} />
        </button>
      </div>
      <NoteEditor key={note.id} content={note.content} autoFocus={autoFocus} onChange={onChange} />
    </div>
  );
}
