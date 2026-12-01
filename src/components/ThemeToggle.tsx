import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type Theme } from "../theme";

const next: Record<Theme, Theme> = { system: "light", light: "dark", dark: "system" };
const labels: Record<Theme, string> = { system: "System", light: "Light", dark: "Dark" };
const icons = { system: Monitor, light: Sun, dark: Moon };

export function ThemeToggle() {
  const [theme, setTheme] = useTheme();
  const Icon = icons[theme];

  return (
    <button
      type="button"
      onClick={() => setTheme(next[theme])}
      title={`Theme: ${labels[theme]}`}
      aria-label={`Theme: ${labels[theme]}. Click to switch to ${labels[next[theme]]}.`}
      className="flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted hover:bg-hover hover:text-fg"
    >
      <Icon size={16} />
      {labels[theme]}
    </button>
  );
}
