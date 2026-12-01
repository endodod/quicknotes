import { FileText, PanelLeftClose, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

type Props = {
  mode: "panel" | "drawer";
  onClose: () => void;
  className?: string;
};

export function Sidebar({ mode, onClose, className = "" }: Props) {
  const CloseIcon = mode === "panel" ? PanelLeftClose : X;

  return (
    <aside className={`flex w-56 shrink-0 flex-col bg-surface ${className}`}>
      <div className="flex items-center justify-between px-3 py-2">
        <span className="text-sm font-semibold">QuickNotes</span>
        <button
          type="button"
          onClick={onClose}
          aria-label={mode === "panel" ? "Collapse sidebar" : "Close menu"}
          title={mode === "panel" ? "Collapse sidebar" : "Close menu"}
          className="rounded-md p-1 text-muted hover:bg-hover hover:text-fg"
        >
          <CloseIcon size={16} />
        </button>
      </div>

      <nav className="flex flex-col gap-0.5 px-2 py-1">
        <button
          type="button"
          aria-current="page"
          className="flex items-center gap-2 rounded-md bg-hover px-2 py-1.5 text-left text-sm"
        >
          <FileText size={16} className="text-muted" />
          All notes
        </button>
      </nav>

      <div className="mt-auto px-2 py-2">
        <ThemeToggle />
      </div>
    </aside>
  );
}
