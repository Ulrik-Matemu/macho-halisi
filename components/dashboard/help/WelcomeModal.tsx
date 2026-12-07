"use client";

import React, { useEffect, useState } from "react";
import { CirclePlay } from "lucide-react";
import Dialog from "@/components/dashboard/ui/Dialog";
import Button from "@/components/dashboard/ui/Button";
import { deferWelcome, welcomeDeferred } from "@/lib/dashboard/help/storage";
import type { UserRole } from "@/lib/auth/types";
import { useHelp } from "./help-context";
import { inline } from "./RichText";

const ROLE_INTRO: Record<UserRole, string> = {
  ADMIN:
    "You're signed in as an **Admin**: you can do everything, from creating and editing content to publishing it on the website and managing enquiries, analytics, monitoring and staff accounts.",
  EDITOR:
    "You're signed in as an **Editor**: you can create and edit itineraries, accommodations and destinations, and mark work **Ready for review**. An admin publishes it to the website.",
  AUTHOR:
    "You're signed in as an **Author**: you can create and edit itineraries, accommodations and destinations, and mark work **Ready for review**. An admin publishes it to the website.",
  VIEWER: "You have **view-only** access: you can look at every itinerary, accommodation and destination, but not change them.",
};

/** First-visit offer of the welcome tour (per user, per browser). */
export default function WelcomeModal() {
  const { progress, role, activeTour, helpOpen, startTour, markWelcomeDone } = useHelp();
  const [ready, setReady] = useState(false);
  // Only mounted client-side (inside the signed-in shell), so sessionStorage is available here.
  const [deferred, setDeferred] = useState(() => welcomeDeferred());

  // Let the first page paint before offering the tour.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 700);
    return () => clearTimeout(t);
  }, []);

  const open = ready && !deferred && progress.welcome === "pending" && !activeTour && !helpOpen;

  const later = () => {
    deferWelcome();
    setDeferred(true);
  };

  return (
    <Dialog
      open={open}
      onClose={later}
      title="Welcome to the Macho Halisi dashboard"
      description="Take a two-minute tour to see where everything is. You can stop at any time."
      footer={
        <>
          <Button variant="ghost" onClick={markWelcomeDone}>
            Don&apos;t show again
          </Button>
          <Button variant="secondary" onClick={later}>
            Maybe later
          </Button>
          <Button variant="primary" icon={<CirclePlay className="w-4 h-4" />} onClick={() => startTour("welcome")}>
            Take the tour
          </Button>
        </>
      }
    >
      <div className="space-y-3 leading-relaxed" style={{ color: "var(--dash-text-muted)" }}>
        <p>{inline(ROLE_INTRO[role])}</p>
        <p>
          Help is always one click away: the <strong style={{ color: "var(--dash-text)" }}>?</strong> button at the top right (or the ? key) has guides for
          every page, and <strong style={{ color: "var(--dash-text)" }}>ⓘ</strong> icons explain individual fields.
        </p>
      </div>
    </Dialog>
  );
}
