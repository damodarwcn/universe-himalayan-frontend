export function JsonLd({ data }: { data: unknown }) {
  if (!data) return null;
  const nodes = (Array.isArray(data) ? data : [data]).filter(Boolean);
  if (!nodes.length) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(nodes).replace(/</g, "\\u003c"),
      }}
    />
  );
}
