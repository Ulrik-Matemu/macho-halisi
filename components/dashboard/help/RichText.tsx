import React from "react";

/** Renders `**bold**` and `*italic*` inside a line of help copy. */
export function inline(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, i) => {
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} style={{ color: "var(--dash-text)", fontWeight: 600 }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

/** Help copy: blank lines separate paragraphs. */
export default function RichText({ text, className = "", style }: { text: string; className?: string; style?: React.CSSProperties }) {
  return (
    <>
      {text.split(/\n\s*\n/).map((para, i) => (
        <p key={i} className={className} style={style}>
          {inline(para)}
        </p>
      ))}
    </>
  );
}
