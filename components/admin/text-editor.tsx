"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Underline } from "@tiptap/extension-underline";
import { TextAlign } from "@tiptap/extension-text-align";
import { Link } from "@tiptap/extension-link";
import { Image } from "@tiptap/extension-image";
import { Table, TableRow, TableCell, TableHeader } from "@tiptap/extension-table";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Placeholder } from "@tiptap/extension-placeholder";
import { CharacterCount } from "@tiptap/extension-character-count";
import { FilePicker } from "@/components/admin/file-picker";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Heading1, Heading2, Heading3, Heading4,
  AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, Indent, Outdent,
  Link as LinkIcon, Unlink, Image as ImageIcon,
  Table as TableIcon, Plus, Minus,
  Undo2, Redo2, Code, Quote, Highlighter,
  RemoveFormatting, Maximize2, Minimize2,
} from "lucide-react";

interface TextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  minHeight?: string;
  maxLength?: number;
}

function ToolbarButton({
  onClick,
  active = false,
  disabled = false,
  title,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        "h-7 w-7 flex items-center justify-center rounded-[2px] transition-colors shrink-0",
        active
          ? "bg-[#136ca7] text-white"
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
        disabled && "opacity-40 cursor-not-allowed"
      )}
    >
      {children}
    </button>
  );
}

function ToolbarSeparator() {
  return <div className="w-px h-6 bg-gray-200 shrink-0" />;
}

export function TextEditor({
  value,
  onChange,
  placeholder = "Start writing...",
  label,
  minHeight = "200px",
  maxLength,
}: TextEditorProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [showTableMenu, setShowTableMenu] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4] },
      }),
      Underline,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { class: "text-[#136ca7] underline" },
      }),
      Image.configure({
        HTMLAttributes: { class: "max-w-full h-auto rounded-[2px]" },
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Placeholder.configure({ placeholder }),
      CharacterCount.configure({ limit: maxLength }),
    ],
    content: value || "",
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none focus:outline-none min-h-[200px] px-4 py-3",
        style: `min-height: ${minHeight}`,
      },
    },
  });

  // Keep Tiptap content synced when value changes externally (e.g., opening Edit modal)
  useEffect(() => {
    if (!editor) return;
    const nextContent = value || "";
    if (nextContent !== editor.getHTML()) {
      editor.commands.setContent(nextContent, { emitUpdate: false });
    }
  }, [editor, value]);

  const setLink = useCallback(() => {
    if (!editor) return;
    if (linkUrl) {
      editor.chain().focus().extendMarkRange("link").setLink({ href: linkUrl }).run();
    } else {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    }
    setShowLinkInput(false);
    setLinkUrl("");
  }, [editor, linkUrl]);

  const addImage = useCallback(
    (url: string) => {
      if (!editor) return;
      editor.chain().focus().setImage({ src: url }).run();
    },
    [editor]
  );

  const insertTable = useCallback(
    (rows: number, cols: number) => {
      if (!editor) return;
      editor
        .chain()
        .focus()
        .insertTable({ rows, cols, withHeaderRow: true })
        .run();
      setShowTableMenu(false);
    },
    [editor]
  );

  if (!editor) return null;

  const iconSize = "h-3.5 w-3.5";

  return (
    <>
      <div
        ref={containerRef}
        className={cn(
          "border border-gray-200 rounded-[2px] bg-white",
          isFullscreen && "fixed inset-0 z-50 flex flex-col bg-white"
        )}
      >
        {label && (
          <div className="px-3 py-2 border-b border-gray-200">
            <Label>{label}</Label>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-gray-200 bg-gray-50/50">
          {/* Undo / Redo */}
          <ToolbarButton
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            title="Undo"
          >
            <Undo2 className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            title="Redo"
          >
            <Redo2 className={iconSize} />
          </ToolbarButton>

          <ToolbarSeparator />

          {/* Headings */}
          <ToolbarButton
            onClick={() => editor.chain().focus().setParagraph().run()}
            active={editor.isActive("paragraph") && !editor.isActive("heading")}
            title="Paragraph"
          >
            <span className="text-xs font-bold">P</span>
          </ToolbarButton>
          {[1, 2, 3, 4].map((level) => (
            <ToolbarButton
              key={level}
              onClick={() => editor.chain().focus().toggleHeading({ level: level as 1 | 2 | 3 | 4 }).run()}
              active={editor.isActive("heading", { level })}
              title={`Heading ${level}`}
            >
              <span className="text-xs font-bold">H{level}</span>
            </ToolbarButton>
          ))}

          <ToolbarSeparator />

          {/* Text Formatting */}
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBold().run()}
            active={editor.isActive("bold")}
            title="Bold"
          >
            <Bold className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleItalic().run()}
            active={editor.isActive("italic")}
            title="Italic"
          >
            <Italic className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            active={editor.isActive("underline")}
            title="Underline"
          >
            <UnderlineIcon className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleStrike().run()}
            active={editor.isActive("strike")}
            title="Strikethrough"
          >
            <Strikethrough className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleCode().run()}
            active={editor.isActive("code")}
            title="Inline Code"
          >
            <Code className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            active={editor.isActive("blockquote")}
            title="Blockquote"
          >
            <Quote className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleHighlight({ color: "#fef08a" }).run()}
            active={editor.isActive("highlight")}
            title="Highlight"
          >
            <Highlighter className={iconSize} />
          </ToolbarButton>

          <ToolbarSeparator />

          {/* Text Color */}
          <div className="relative">
            <ToolbarButton
              onClick={() => setShowColorPicker(!showColorPicker)}
              title="Text Color"
            >
              <div className="flex flex-col items-center">
                <span className="text-xs font-bold leading-none">A</span>
                <div className="w-3 h-1 rounded-sm bg-gray-900 mt-0.5" />
              </div>
            </ToolbarButton>
            {showColorPicker && (
              <div className="absolute top-full left-0 z-50 mt-1 p-2 bg-white border border-gray-200 rounded-[2px] shadow-sm grid grid-cols-6 gap-1">
                {["#000000", "#374151", "#dc2626", "#ea580c", "#ca8a04", "#16a34a",
                  "#0284c7", "#7c3aed", "#db2777", "#6b7280", "#991b1b", "#c2410c",
                  "#a16207", "#15803d", "#0369a1", "#6d28d9", "#be185d", "#f8fafc",
                ].map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => {
                      editor.chain().focus().setColor(color).run();
                      setShowColorPicker(false);
                    }}
                    className="w-5 h-5 rounded-[1px] border border-gray-200 hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            )}
          </div>

          <ToolbarSeparator />

          {/* Alignment */}
          <ToolbarButton
            onClick={() => editor.chain().focus().setTextAlign("left").run()}
            active={editor.isActive({ textAlign: "left" })}
            title="Align Left"
          >
            <AlignLeft className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().setTextAlign("center").run()}
            active={editor.isActive({ textAlign: "center" })}
            title="Align Center"
          >
            <AlignCenter className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().setTextAlign("right").run()}
            active={editor.isActive({ textAlign: "right" })}
            title="Align Right"
          >
            <AlignRight className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().setTextAlign("justify").run()}
            active={editor.isActive({ textAlign: "justify" })}
            title="Justify"
          >
            <AlignJustify className={iconSize} />
          </ToolbarButton>

          <ToolbarSeparator />

          {/* Lists */}
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            active={editor.isActive("bulletList")}
            title="Bullet List"
          >
            <List className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            active={editor.isActive("orderedList")}
            title="Numbered List"
          >
            <ListOrdered className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().sinkListItem("listItem").run()}
            disabled={!editor.can().sinkListItem("listItem")}
            title="Indent"
          >
            <Indent className={iconSize} />
          </ToolbarButton>
          <ToolbarButton
            onClick={() => editor.chain().focus().liftListItem("listItem").run()}
            disabled={!editor.can().liftListItem("listItem")}
            title="Outdent"
          >
            <Outdent className={iconSize} />
          </ToolbarButton>

          <ToolbarSeparator />

          {/* Link */}
          <ToolbarButton
            onClick={() => {
              if (editor.isActive("link")) {
                editor.chain().focus().unsetLink().run();
              } else {
                setShowLinkInput(!showLinkInput);
              }
            }}
            active={editor.isActive("link")}
            title="Insert Link"
          >
            {editor.isActive("link") ? <Unlink className={iconSize} /> : <LinkIcon className={iconSize} />}
          </ToolbarButton>

          {/* Image */}
          <ToolbarButton
            onClick={() => setShowImagePicker(true)}
            title="Insert Image"
          >
            <ImageIcon className={iconSize} />
          </ToolbarButton>

          {/* Table */}
          <div className="relative">
            <ToolbarButton
              onClick={() => setShowTableMenu(!showTableMenu)}
              active={editor.isActive("table")}
              title="Insert Table"
            >
              <TableIcon className={iconSize} />
            </ToolbarButton>
            {showTableMenu && (
              <div className="absolute top-full left-0 z-50 mt-1 p-3 bg-white border border-gray-200 rounded-[2px] shadow-sm">
                <p className="text-xs text-gray-500 mb-2 font-medium">Insert Table</p>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    [2, 2], [2, 3], [2, 4], [3, 3],
                    [3, 4], [4, 4], [4, 6], [5, 5],
                  ].map(([rows, cols]) => (
                    <button
                      key={`${rows}x${cols}`}
                      type="button"
                      onClick={() => insertTable(rows, cols)}
                      className="px-2 py-1 text-xs border border-gray-200 rounded-[2px] hover:bg-gray-50 text-gray-700"
                    >
                      {rows}×{cols}
                    </button>
                  ))}
                </div>
                {editor.isActive("table") && (
                  <div className="mt-2 pt-2 border-t border-gray-200 space-y-1">
                    <button
                      type="button"
                      onClick={() => editor.chain().focus().addColumnAfter().run()}
                      className="block w-full text-left px-2 py-1 text-xs hover:bg-gray-50 rounded-[2px]"
                    >
                      Add Column After
                    </button>
                    <button
                      type="button"
                      onClick={() => editor.chain().focus().addRowAfter().run()}
                      className="block w-full text-left px-2 py-1 text-xs hover:bg-gray-50 rounded-[2px]"
                    >
                      Add Row After
                    </button>
                    <button
                      type="button"
                      onClick={() => editor.chain().focus().deleteColumn().run()}
                      className="block w-full text-left px-2 py-1 text-xs hover:bg-gray-50 rounded-[2px] text-red-600"
                    >
                      Delete Column
                    </button>
                    <button
                      type="button"
                      onClick={() => editor.chain().focus().deleteRow().run()}
                      className="block w-full text-left px-2 py-1 text-xs hover:bg-gray-50 rounded-[2px] text-red-600"
                    >
                      Delete Row
                    </button>
                    <button
                      type="button"
                      onClick={() => editor.chain().focus().deleteTable().run()}
                      className="block w-full text-left px-2 py-1 text-xs hover:bg-gray-50 rounded-[2px] text-red-600"
                    >
                      Delete Table
                    </button>
                    <button
                      type="button"
                      onClick={() => editor.chain().focus().mergeCells().run()}
                      className="block w-full text-left px-2 py-1 text-xs hover:bg-gray-50 rounded-[2px]"
                    >
                      Merge Cells
                    </button>
                    <button
                      type="button"
                      onClick={() => editor.chain().focus().splitCell().run()}
                      className="block w-full text-left px-2 py-1 text-xs hover:bg-gray-50 rounded-[2px]"
                    >
                      Split Cell
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <ToolbarSeparator />

          {/* Clear Formatting */}
          <ToolbarButton
            onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
            title="Clear Formatting"
          >
            <RemoveFormatting className={iconSize} />
          </ToolbarButton>

          {/* Fullscreen */}
          <ToolbarButton
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className={iconSize} /> : <Maximize2 className={iconSize} />}
          </ToolbarButton>
        </div>

        {/* Link Input */}
        {showLinkInput && (
          <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border-b border-gray-200">
            <LinkIcon className="h-3.5 w-3.5 text-gray-500 shrink-0" />
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com"
              className="flex-1 text-sm border border-gray-200 rounded-[2px] px-2 py-1 focus:outline-none focus:ring-1 focus:ring-[#136ca7]"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  setLink();
                }
              }}
              autoFocus
            />
            <button
              type="button"
              onClick={setLink}
              className="px-3 py-1 text-xs font-medium bg-[#136ca7] text-white rounded-[2px] hover:bg-[#0f5a8f]"
            >
              Apply
            </button>
            <button
              type="button"
              onClick={() => { setShowLinkInput(false); setLinkUrl(""); }}
              className="px-3 py-1 text-xs font-medium text-gray-600 hover:text-gray-900"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Editor */}
        <div className={cn("overflow-y-auto", isFullscreen ? "flex-1" : "")}>
          <EditorContent editor={editor} />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-3 py-1.5 border-t border-gray-200 bg-gray-50/50">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">
              {editor.storage.characterCount?.characters() || 0}
              {maxLength ? ` / ${maxLength}` : ""} characters
            </span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xs text-gray-400">
              {editor.storage.characterCount?.words() || 0} words
            </span>
          </div>
        </div>
      </div>

      {/* Image Picker */}
      <FilePicker
        open={showImagePicker}
        onOpenChange={setShowImagePicker}
        onSelect={(url) => addImage(url)}
        title="Insert Image"
      />
    </>
  );
}
