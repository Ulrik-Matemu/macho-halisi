"use client";

import React, { useId } from "react";
import InfoTip from "@/components/dashboard/help/InfoTip";
import type { TipId } from "@/lib/dashboard/help/tips";
import type { TourTarget } from "@/lib/dashboard/help/targets";

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  /** Adds an ⓘ next to the label (copy lives in lib/dashboard/help/tips.ts). */
  tip?: TipId;
  /** Makes the whole field a guided-tour anchor. */
  tourId?: TourTarget;
  children: (ids: { id: string; describedBy?: string }) => React.ReactNode;
}

/**
 * Wires a label to its control via htmlFor/id and to its hint/error via
 * aria-describedby — the current forms mostly render `<label>` as an
 * unassociated sibling of the input, so a screen reader announces neither
 * relationship. `error` renders as role="alert" so validation is announced
 * the moment it appears.
 */
export default function Field({ label, hint, error, required, tip, tourId, children }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  const labelEl = (
    <label htmlFor={id} className={`dash-label block ${tip ? "" : "mb-1.5"}`} style={{ color: "var(--dash-text-muted)" }}>
      {label}
      {required && (
        <span style={{ color: "var(--dash-status-danger)" }} aria-hidden="true">
          {" "}
          *
        </span>
      )}
    </label>
  );

  return (
    <div data-tour={tourId}>
      {tip ? (
        // The ⓘ sits beside the label, not inside it, so clicking it doesn't focus the input.
        <div className="flex items-center gap-0.5 mb-1">
          {labelEl}
          <InfoTip id={tip} size={13} />
        </div>
      ) : (
        labelEl
      )}
      {children({ id, describedBy })}
      {hint && !error && (
        <p id={hintId} className="text-xs mt-1.5" style={{ color: "var(--dash-text-subtle)" }}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs mt-1.5" style={{ color: "var(--dash-status-danger)" }}>
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "dash-focusable w-full rounded-md px-3.5 py-2.5 text-sm placeholder:opacity-50 transition-colors disabled:opacity-60";

export const inputStyle: React.CSSProperties = {
  background: "var(--dash-surface-2)",
  border: "1px solid var(--dash-border-strong)",
  color: "var(--dash-text)",
};
