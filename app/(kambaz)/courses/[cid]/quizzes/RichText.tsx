"use client";
import { useEffect, useRef } from "react";

// Minimal WYSIWYG: a contentEditable box with a small formatting toolbar.
// Uncontrolled after mount (remount with a new `key` to load different HTML)
// so typing never resets the caret.
const buttons: [string, string, string][] = [
  ["bold", "B", "Bold"],
  ["italic", "I", "Italic"],
  ["underline", "U", "Underline"],
  ["insertUnorderedList", "• List", "Bulleted list"],
  ["insertOrderedList", "1. List", "Numbered list"],
];

export default function RichText({
  value,
  onChange,
  id,
}: {
  value: string;
  onChange: (html: string) => void;
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.innerHTML = value;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="rounded border">
      <div className="flex gap-1 border-b bg-neutral-50 p-1">
        {buttons.map(([cmd, label, title]) => (
          <button
            key={cmd}
            type="button"
            title={title}
            className="rounded border bg-white px-2 py-0.5 text-sm"
            onMouseDown={(e) => {
              e.preventDefault();
              document.execCommand(cmd);
              onChange(ref.current?.innerHTML ?? "");
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        id={id}
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        className="min-h-24 p-2 outline-none"
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
      />
    </div>
  );
}
