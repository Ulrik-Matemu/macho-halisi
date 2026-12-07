"use client";

import React from "react";
import { CircleHelp } from "lucide-react";
import { DISCOVERY_ITEMS } from "@/lib/dashboard/help/discovery";
import { anchor } from "@/lib/dashboard/help/targets";
import { roleAllowed } from "@/lib/dashboard/help/types";
import { useHelp } from "./help-context";

/** "?" in the top bar. A dot appears while there are new features the user hasn't seen. */
export default function HelpButton() {
  const { openHelp, progress, role } = useHelp();
  const unseen = DISCOVERY_ITEMS.some((d) => roleAllowed(d.roles, role) && !progress.discoverySeen.includes(d.id));

  return (
    <button
      type="button"
      onClick={() => openHelp()}
      aria-label={unseen ? "Help and guides (new features to explore)" : "Help and guides"}
      title="Help (?)"
      aria-keyshortcuts="Shift+/"
      {...anchor("topbar-help")}
      className="dash-focusable relative ml-auto shrink-0 inline-flex items-center gap-1.5 px-2.5 py-2 rounded-md text-sm transition-colors cursor-pointer hover:bg-[var(--dash-surface-2)]"
      style={{ color: "var(--dash-text-muted)" }}
    >
      <CircleHelp className="w-5 h-5" aria-hidden="true" />
      <span className="hidden sm:inline">Help</span>
      {unseen && (
        <span className="absolute top-1.5 left-6 w-2 h-2 rounded-full" style={{ background: "var(--dash-accent)", boxShadow: "0 0 0 2px var(--dash-bg)" }} aria-hidden="true" />
      )}
    </button>
  );
}
