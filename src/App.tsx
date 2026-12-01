import { ThemeToggle } from "./components/ThemeToggle";

function App() {
  return (
    <div className="flex h-screen flex-col">
      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-2">
        <h1 className="text-sm font-semibold">QuickNotes</h1>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center justify-center text-sm text-muted">
        No notes yet
      </main>
    </div>
  );
}

export default App;
