"use client";

import React, { useId } from "react";
import InfoTip from "@/components/dashboard/help/InfoTip";
import type { TipId } from "@/lib/dashboard/help/tips";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: React.ReactNode;
  description?: string;
  disabled?: boolean;
  /** Adds an ⓘ after the label (copy lives in lib/dashboard/help/tips.ts). */
  tip?: TipId;
}

/**
 * Replaces the peer-checkbox toggles (OverviewTab price-on-request,
 * new-itinerary form) that used `sr-only` + `peer-focus:outline-none`,
 * which suppresses the focus ring entirely for keyboard users — this
 * keeps the input visually hidden but lets :focus-visible reach the
 * visible track via the sibling selector below.
 */
export default function Switch({ checked, onChange, label, description, disabled, tip }: SwitchProps) {
  const id = useId();
  // Two <label>s for one input (text and track) so the optional ⓘ can sit
  // between them without being inside a label — clicking it must not toggle.
  return (
    <div className={`flex items-center justify-between gap-4 ${disabled ? "opacity-60" : ""}`}>
      <span className="flex items-start gap-1 min-w-0">
        <label htmlFor={id} className={disabled ? "" : "cursor-pointer"}>
          <span className="text-sm block" style={{ color: "var(--dash-text)" }}>
            {label}
          </span>
          {description && (
            <span className="text-xs block mt-0.5" style={{ color: "var(--dash-text-subtle)" }}>
              {description}
            </span>
          )}
        </label>
        {tip && <InfoTip id={tip} size={13} />}
      </span>
      <label htmlFor={id} className={`relative inline-flex items-center shrink-0 ${disabled ? "" : "cursor-pointer"}`}>
        <input
          id={id}
          type="checkbox"
          disabled={disabled}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className="w-11 h-6 rounded-full transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2"
          style={{
            background: checked ? "var(--dash-accent-fill)" : "var(--dash-surface-3)",
            outlineColor: "var(--dash-focus-ring)",
          }}
        >
          <span
            className="block w-5 h-5 mt-0.5 ml-0.5 rounded-full bg-white transition-transform"
            style={{ transform: checked ? "translateX(20px)" : "translateX(0)" }}
          />
        </span>
      </label>
    </div>
  );
}
