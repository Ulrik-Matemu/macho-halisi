"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowLeft, BookOpen, ChevronRight, CircleCheck, CirclePlay, Keyboard, RotateCcw, Search, Sparkles, X } from "lucide-react";
import { TOPICS, TOPIC_SECTIONS, getTopic } from "@/lib/dashboard/help/topics";
import { DISCOVER_TOUR, TOURS, discoveryTourId, getTour } from "@/lib/dashboard/help/tours";
import { DISCOVERY_ITEMS } from "@/lib/dashboard/help/discovery";
import { ROUTES } from "@/lib/dashboard/help/routes";
import { searchHelp } from "@/lib/dashboard/help/search";
import { roleAllowed, type Topic, type Tour } from "@/lib/dashboard/help/types";
import { useHelp } from "./help-context";
import TopicRenderer from "./TopicRenderer";
import { isTypingTarget, useFocusTrap } from "./useFocusTrap";

const ROLE_LABEL = { ADMIN: "Admin", EDITOR: "Editor", AUTHOR: "Author", VIEWER: "Viewer" } as const;

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="dash-label px-1 mb-2" style={{ color: "var(--dash-text-subtle)" }}>
      {children}
    </h3>
  );
}

function Row({ onClick, icon, title, summary, trailing }: { onClick: () => void; icon: React.ReactNode; title: string; summary?: string; trailing?: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="dash-focusable w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer hover:bg-[var(--dash-surface-2)]"
    >
      <span className="mt-0.5 shrink-0" style={{ color: "var(--dash-accent)" }} aria-hidden="true">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm" style={{ color: "var(--dash-text)" }}>
          {title}
        </span>
        {summary && (
          <span className="block text-xs mt-0.5" style={{ color: "var(--dash-text-subtle)" }}>
            {summary}
          </span>
        )}
      </span>
      {trailing ?? <ChevronRight className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "var(--dash-text-subtle)" }} aria-hidden="true" />}
    </button>
  );
}

/**
 * The Help Center: a searchable slide-over with help for the current page,
 * every guided tour, what's new, all topics, and keyboard shortcuts.
 * Opened from the ? button in the top bar, the ? key, the account menu,
 * or "Learn more" in an ⓘ tip.
 */
export default function HelpPanel() {
  const { helpOpen, helpTopicId } = useHelp();
  if (!helpOpen) return null;
  // Remounted on every open (and when a different topic is requested), so the view always starts fresh.
  return <HelpPanelContent key={helpTopicId ?? "home"} initialTopicId={helpTopicId} />;
}

function HelpPanelContent({ initialTopicId }: { initialTopicId: string | null }) {
  const { closeHelp, role, progress, startTour, resetProgress } = useHelp();
  const pathname = usePathname() || "";
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [topicId, setTopicId] = useState<string | null>(initialTopicId);
  const [confirmReset, setConfirmReset] = useState(false);

  // Lock page scroll and restore focus to whatever opened help.
  useEffect(() => {
    const trigger = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, []);

  // Focus the topic heading when a topic opens, otherwise the search box.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    const raf = requestAnimationFrame(() => {
      if (topicId) panelRef.current?.querySelector<HTMLElement>("[data-topic-heading]")?.focus();
      else if (!panelRef.current?.contains(document.activeElement)) searchRef.current?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [topicId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeHelp();
      } else if (e.key === "/" && !isTypingTarget(e.target)) {
        e.preventDefault();
        setTopicId(null);
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [closeHelp]);

  useFocusTrap(panelRef, true);

  const pageMatches = (pages: RegExp[]) => pages.some((r) => r !== ROUTES.any && r.test(pathname));
  const tours = useMemo(() => [...TOURS, DISCOVER_TOUR].filter((t) => roleAllowed(t.roles, role)), [role]);
  const pageTours = tours.filter((t) => pageMatches(t.pages));
  const pageTopics = TOPICS.filter((t) => roleAllowed(t.roles, role) && pageMatches(t.pages));
  const discovery = DISCOVERY_ITEMS.filter((d) => roleAllowed(d.roles, role)).sort((a, b) => b.since.localeCompare(a.since));
  const results = useMemo(() => (query.trim() ? searchHelp(query, role) : []), [query, role]);
  const topic = topicId ? getTopic(topicId) : undefined;

  const done = (t: Tour) => (progress.tours[t.id] ?? 0) >= t.version;

  const tourButton = (t: Tour, compact = false) => (
    <Row
      key={t.id}
      onClick={() => startTour(t.id)}
      icon={done(t) ? <CircleCheck className="w-4 h-4" /> : <CirclePlay className="w-4 h-4" />}
      title={t.title}
      summary={compact ? undefined : `${t.summary}${t.duration ? ` · ${t.duration}` : ""}`}
      trailing={
        <span className="text-xs shrink-0 mt-0.5" style={{ color: done(t) ? "var(--dash-status-published)" : "var(--dash-accent)" }}>
          {done(t) ? "Done · Restart" : "Start"}
        </span>
      }
    />
  );

  const topicButton = (t: Topic) => <Row key={t.id} onClick={() => setTopicId(t.id)} icon={<BookOpen className="w-4 h-4" />} title={t.title} summary={t.summary} />;

  let content: React.ReactNode;

  if (topic) {
    const related = TOPICS.filter((t) => t.section === topic.section && t.id !== topic.id && roleAllowed(t.roles, role)).slice(0, 4);
    const relatedTour = topic.tourId ? getTour(topic.tourId) : undefined;
    content = (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => setTopicId(null)}
          className="dash-focusable inline-flex items-center gap-1.5 text-xs rounded cursor-pointer"
          style={{ color: "var(--dash-text-subtle)" }}
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> All help
        </button>
        <div className="space-y-1">
          <p className="dash-label" style={{ color: "var(--dash-accent)" }}>
            {topic.section}
          </p>
          <h3 data-topic-heading tabIndex={-1} className="dash-title outline-none" style={{ color: "var(--dash-text)" }}>
            {topic.title}
          </h3>
        </div>
        <TopicRenderer blocks={topic.blocks} />
        {relatedTour && roleAllowed(relatedTour.roles, role) && (
          <button
            type="button"
            onClick={() => startTour(relatedTour.id)}
            className="dash-focusable w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium cursor-pointer"
            style={{ background: "var(--dash-accent-fill)", color: "var(--dash-accent-on-fill)" }}
          >
            <CirclePlay className="w-4 h-4" aria-hidden="true" /> Show me: {relatedTour.title} tour
          </button>
        )}
        {related.length > 0 && (
          <div className="pt-2">
            <SectionHeading>Related</SectionHeading>
            <div className="space-y-0.5">{related.map(topicButton)}</div>
          </div>
        )}
      </div>
    );
  } else if (query.trim()) {
    content =
      results.length === 0 ? (
        <div className="text-sm px-1 space-y-2" style={{ color: "var(--dash-text-subtle)" }}>
          <p>No help matches “{query}”.</p>
          <p>Try a simpler word such as “publish”, “photo”, “slug” or “password”, or browse the topics below by clearing the search.</p>
        </div>
      ) : (
        <div className="space-y-0.5" role="list" aria-label="Search results">
          {results.map((r) =>
            r.kind === "topic" ? (
              <div role="listitem" key={`t-${r.topic.id}`}>
                {topicButton(r.topic)}
              </div>
            ) : (
              <div role="listitem" key={`g-${r.tour.id}`}>
                {tourButton(r.tour)}
              </div>
            )
          )}
        </div>
      );
  } else {
    content = (
      <div className="space-y-7">
        {(pageTours.length > 0 || pageTopics.length > 0) && (
          <section>
            <SectionHeading>On this page</SectionHeading>
            <div className="space-y-0.5">
              {pageTours.map((t) => tourButton(t))}
              {pageTopics.map(topicButton)}
            </div>
          </section>
        )}

        <section>
          <SectionHeading>What&apos;s new &amp; hidden features</SectionHeading>
          <div className="space-y-0.5">
            {discovery.map((d) => {
              const seen = progress.discoverySeen.includes(d.id);
              return (
                <Row
                  key={d.id}
                  onClick={() => startTour(discoveryTourId(d.id))}
                  icon={<Sparkles className="w-4 h-4" />}
                  title={d.title}
                  trailing={
                    <span className="text-xs shrink-0 mt-0.5 flex items-center gap-1.5" style={{ color: "var(--dash-accent)" }}>
                      {!seen && <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--dash-accent)" }} aria-label="Not seen yet" />}
                      Show me
                    </span>
                  }
                />
              );
            })}
          </div>
        </section>

        <section>
          <SectionHeading>Guided tours</SectionHeading>
          <div className="space-y-0.5">{tours.map((t) => tourButton(t))}</div>
        </section>

        {TOPIC_SECTIONS.map((section) => {
          const list = TOPICS.filter((t) => t.section === section && roleAllowed(t.roles, role));
          if (list.length === 0) return null;
          return (
            <section key={section}>
              <SectionHeading>{section}</SectionHeading>
              <div className="space-y-0.5">{list.map(topicButton)}</div>
            </section>
          );
        })}

        <section>
          <SectionHeading>Keyboard shortcuts</SectionHeading>
          <dl className="text-sm rounded-lg overflow-hidden" style={{ border: "1px solid var(--dash-border)" }}>
            {[
              ["?", "Open or close this help"],
              ["/", "Search help (while it's open)"],
              ["→  ←", "Next / previous step in a tour"],
              ["Esc", "Close help, a tip or a tour"],
            ].map(([key, desc]) => (
              <div key={key} className="flex items-center justify-between gap-3 px-3 py-2" style={{ borderTop: "1px solid var(--dash-border)" }}>
                <dt style={{ color: "var(--dash-text-muted)" }}>{desc}</dt>
                <dd>
                  <kbd className="dash-code text-xs px-1.5 py-0.5 rounded" style={{ background: "var(--dash-surface-3)", color: "var(--dash-text)", border: "1px solid var(--dash-border-strong)" }}>
                    {key}
                  </kbd>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="text-xs space-y-2 px-1" style={{ color: "var(--dash-text-subtle)" }}>
          <p>
            Signed in as {ROLE_LABEL[role]}: help shows what your role can use. Your developer can also send you the full written staff guide.
          </p>
          {confirmReset ? (
            <div className="flex items-center gap-3 flex-wrap">
              <span>Show the welcome tour, tips and new-feature dots again?</span>
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="dash-focusable underline rounded cursor-pointer"
                style={{ color: "var(--dash-accent)" }}
              >
                Yes, reset
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="dash-focusable underline rounded cursor-pointer">
                Cancel
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirmReset(true)} className="dash-focusable inline-flex items-center gap-1.5 underline rounded cursor-pointer">
              <RotateCcw className="w-3 h-3" aria-hidden="true" /> Reset help progress
            </button>
          )}
        </section>
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-[55] animate-in fade-in" style={{ background: "rgb(0 0 0 / 45%)" }} onMouseDown={closeHelp} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="fixed z-[56] top-0 right-0 bottom-0 w-full sm:w-[440px] flex flex-col shadow-2xl outline-none dash-help-panel"
        style={{ background: "var(--dash-surface-1)", borderLeft: "1px solid var(--dash-border-strong)" }}
      >
        <div className="px-5 pt-5 pb-4 space-y-4 shrink-0" style={{ borderBottom: "1px solid var(--dash-border)" }}>
          <div className="flex items-center justify-between gap-3">
            <h2 id={titleId} className="dash-title flex items-center gap-2" style={{ color: "var(--dash-text)" }}>
              <BookOpen className="w-5 h-5" style={{ color: "var(--dash-accent)" }} aria-hidden="true" />
              Help &amp; guides
            </h2>
            <button
              type="button"
              onClick={closeHelp}
              aria-label="Close help"
              title="Close (Esc)"
              className="dash-focusable p-1.5 rounded-md cursor-pointer"
              style={{ color: "var(--dash-text-subtle)" }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <label className="relative block">
            <span className="sr-only">Search help</span>
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--dash-text-subtle)" }} aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setTopicId(null);
              }}
              placeholder="Search help, e.g. publish, photo, slug…"
              className="dash-focusable w-full rounded-md pl-9 pr-12 py-2.5 text-sm"
              style={{ background: "var(--dash-surface-2)", border: "1px solid var(--dash-border-strong)", color: "var(--dash-text)" }}
            />
            <kbd
              className="hidden sm:block absolute right-3 top-1/2 -translate-y-1/2 dash-code text-[11px] px-1.5 rounded pointer-events-none"
              style={{ color: "var(--dash-text-subtle)", border: "1px solid var(--dash-border-strong)" }}
              aria-hidden="true"
            >
              /
            </kbd>
          </label>
        </div>
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-5">
          {content}
        </div>
        <div className="px-5 py-3 shrink-0 flex items-center gap-2 text-xs" style={{ borderTop: "1px solid var(--dash-border)", color: "var(--dash-text-subtle)" }}>
          <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
          Press <kbd className="dash-code px-1 rounded" style={{ border: "1px solid var(--dash-border-strong)" }}>?</kbd> anywhere to open help
        </div>
      </div>
    </>
  );
}
