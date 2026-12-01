import { NotebookPen, PanelLeftOpen } from "lucide-react";

type Props = {
  count: number;
  onOpenSidebar?: () => void;
  className?: string;
};

export function NoteList({ count, onOpenSidebar, className = "" }: Props) {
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
        <span className="text-xs text-muted">{count}</span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
        <NotebookPen size={28} className="text-muted" />
        <p className="text-sm font-medium">No notes yet</p>
        <p className="text-xs text-muted">Notes you create will show up here.</p>
      </div>
    </section>
  );
}
