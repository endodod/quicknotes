function textLines(content: string) {
  return content
    .split("\n")
    .map((line) =>
      line
        .replace(/^\s*(#+|>|[-*+]|\d+\.)\s+/, "")
        .replace(/^\[[ xX]\]\s+/, "")
        .replace(/[*_`~]/g, "")
        .trim(),
    )
    .filter(Boolean);
}

export function noteTitle(content: string) {
  return textLines(content)[0]?.slice(0, 100) || "Untitled";
}

export function notePreview(content: string) {
  return textLines(content)[1]?.slice(0, 140) ?? "";
}

export function formatUpdated(timestamp: number) {
  const date = new Date(timestamp);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
}
