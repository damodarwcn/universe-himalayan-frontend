export function parseEquipmentBullets(description?: string | null): string[] {
  if (!description) return [];
  const trimmed = description.trim();
  if (!trimmed) return [];

  // 1. Try JSON parse
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      // ignore
    }
  }

  // 2. Try HTML list items <li>...</li>
  if (trimmed.includes("<li")) {
    const matches = trimmed.match(/<li[^>]*>(.*?)<\/li>/gi);
    if (matches && matches.length > 0) {
      return matches
        .map((m) => m.replace(/<[^>]*>/g, "").trim())
        .filter(Boolean);
    }
  }

  // 3. Try splitting by newlines or bullet symbols
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.replace(/^[•\-\*]\s*/, "").trim())
    .filter(Boolean);

  if (lines.length > 0) {
    return lines;
  }

  return [trimmed];
}
