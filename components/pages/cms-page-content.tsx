interface CmsPageContentProps {
  content?: string | null;
}

export function CmsPageContent({ content }: CmsPageContentProps) {
  if (!content) return null;

  const hasVisibleContent = content.replace(/<[^>]*>/g, "").trim().length > 0;
  if (!hasVisibleContent) return null;

  return (
    <div
      className="page-prose text-[#33475B] leading-relaxed text-[14px] sm:text-[15px]"
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
