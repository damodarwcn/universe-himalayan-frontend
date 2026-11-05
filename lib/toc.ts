export interface TocItem {
  id: string;
  text: string;
  level: number;
}

export function parseTocAndInjectIds(htmlContent: string): {
  toc: TocItem[];
  contentWithIds: string;
} {
  if (!htmlContent) {
    return { toc: [], contentWithIds: "" };
  }

  const toc: TocItem[] = [];
  const idCounts = new Map<string, number>();

  const slugify = (text: string): string => {
    return text
      .toLowerCase()
      .replace(/<[^>]*>/g, "")
      .replace(/&[a-z0-9#]+;/gi, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  // Match h1, h2, h3, h4 tags
  const headingRegex = /<h([1-4])([^>]*)>([\s\S]*?)<\/h\1>/gi;

  const contentWithIds = htmlContent.replace(
    headingRegex,
    (fullMatch, levelStr, attrs, innerHtml) => {
      const level = parseInt(levelStr, 10);
      const rawText = innerHtml
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .trim();

      if (!rawText) return fullMatch;

      let id = slugify(rawText);
      if (!id) id = `section-${toc.length + 1}`;

      const count = idCounts.get(id) || 0;
      idCounts.set(id, count + 1);
      if (count > 0) {
        id = `${id}-${count}`;
      }

      toc.push({ id, text: rawText, level });

      // Clean existing id if present or inject new id
      let newAttrs = attrs;
      if (/\bid=["'][^"']*["']/i.test(newAttrs)) {
        newAttrs = newAttrs.replace(/\bid=["'][^"']*["']/i, `id="${id}"`);
      } else {
        newAttrs = ` id="${id}"${newAttrs}`;
      }

      // Add scroll-mt-24 class if not already there
      if (/\bclass=["']([^"']*)["']/i.test(newAttrs)) {
        newAttrs = newAttrs.replace(/\bclass=["']([^"']*)["']/i, (m: string, c: string) => {
          return c.includes("scroll-mt") ? m : `class="${c} scroll-mt-24"`;
        });
      } else {
        newAttrs = ` class="scroll-mt-24"${newAttrs}`;
      }

      return `<h${level}${newAttrs}>${innerHtml}</h${level}>`;
    }
  );

  return { toc, contentWithIds };
}

