import React from "react";
import { AlertTriangle, Info, Lightbulb } from "lucide-react";
import type { Block } from "@/lib/dashboard/help/types";
import { inline } from "./RichText";

const CALLOUT = {
  note: { icon: Info, color: "var(--dash-status-review)", label: "Note" },
  tip: { icon: Lightbulb, color: "var(--dash-status-published)", label: "Tip" },
  warning: { icon: AlertTriangle, color: "var(--dash-status-draft)", label: "Warning" },
} as const;

export default function TopicRenderer({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-4 text-sm leading-relaxed" style={{ color: "var(--dash-text-muted)" }}>
      {blocks.map((b, i) => {
        switch (b.t) {
          case "p":
            return <p key={i}>{inline(b.text)}</p>;
          case "steps":
            return (
              <ol key={i} className="space-y-2.5">
                {b.items.map((item, j) => (
                  <li key={j} className="flex gap-3">
                    <span
                      className="w-5 h-5 rounded-full text-[11px] font-semibold flex items-center justify-center shrink-0 mt-0.5"
                      style={{ background: "var(--dash-accent-soft)", color: "var(--dash-accent)", border: "1px solid var(--dash-accent-soft-border)" }}
                      aria-hidden="true"
                    >
                      {j + 1}
                    </span>
                    <span className="min-w-0">{inline(item)}</span>
                  </li>
                ))}
              </ol>
            );
          case "list":
            return (
              <ul key={i} className="space-y-2">
                {b.items.map((item, j) => (
                  <li key={j} className="flex gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0 mt-2" style={{ background: "var(--dash-accent)" }} aria-hidden="true" />
                    <span className="min-w-0">{inline(item)}</span>
                  </li>
                ))}
              </ul>
            );
          case "table":
            return (
              <div key={i} className="rounded-lg overflow-x-auto" style={{ border: "1px solid var(--dash-border)" }}>
                <table className="w-full text-left text-[13px] border-collapse">
                  <thead>
                    <tr style={{ background: "var(--dash-surface-2)" }}>
                      {b.head.map((h, j) => (
                        <th key={j} scope="col" className="px-3 py-2 font-medium" style={{ color: "var(--dash-text)" }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, j) => (
                      <tr key={j} style={{ borderTop: "1px solid var(--dash-border)" }}>
                        {row.map((cell, k) => (
                          <td key={k} className={`px-3 py-2 align-top ${k === 0 ? "" : row.length > 3 ? "text-center" : ""}`} style={{ color: k === 0 ? "var(--dash-text)" : undefined }}>
                            {inline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "note":
          case "tip":
          case "warning": {
            const c = CALLOUT[b.t];
            const Icon = c.icon;
            return (
              <div
                key={i}
                className="flex gap-2.5 p-3 rounded-lg"
                style={{ background: `color-mix(in srgb, ${c.color} 9%, transparent)`, border: `1px solid color-mix(in srgb, ${c.color} 30%, transparent)` }}
              >
                <Icon className="w-4 h-4 shrink-0 mt-0.5" style={{ color: c.color }} aria-hidden="true" />
                <p className="min-w-0">
                  <span className="sr-only">{c.label}: </span>
                  {inline(b.text)}
                </p>
              </div>
            );
          }
        }
      })}
    </div>
  );
}
