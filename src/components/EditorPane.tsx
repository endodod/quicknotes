import { FileText } from "lucide-react";

export function EditorPane() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center">
      <FileText size={32} className="text-muted" />
      <p className="text-sm font-medium">No note selected</p>
      <p className="text-xs text-muted">Pick a note from the list or create a new one.</p>
    </div>
  );
}
