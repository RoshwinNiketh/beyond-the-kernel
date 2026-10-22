"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Catalog, Category, Topic } from "@/lib/types";
import { selectionState } from "@/lib/validation";

export function useCatalog(initial: Catalog) {
  const router = useRouter();
  // Catalog and schedule are fetched by the page's server component only.
  // No polling, focus listeners, reconnect listeners or mount-time refetch.
  const refresh = useCallback(() => router.refresh(), [router]);
  return {
    catalog: initial,
    stale: initial.source === "unavailable",
    refresh,
  };
}

export function useSelectionClock(catalog: Catalog) {
  const [now, setNow] = useState(() => Date.parse(catalog.server_time));
  useEffect(() => {
    const offset = Date.parse(catalog.server_time) - Date.now();
    const interval = setInterval(() => setNow(Date.now() + offset), 1000);
    return () => clearInterval(interval);
  }, [catalog.server_time]);
  return { state: selectionState(catalog.settings, now), now };
}

export function SourceNotice({ source }: { source: Catalog["source"] }) {
  if (source === "local")
    return (
      <p className="source-notice">
        Local preview. Registrations stay on this computer and are separate from
        the class event.
      </p>
    );
  if (source === "unavailable")
    return (
      <p className="source-notice" role="status">
        The topic guide is available. Live counts and registration will return
        when the service is ready.
      </p>
    );
  return null;
}

export function OpeningStatus({
  catalog,
  large = false,
}: {
  catalog: Catalog;
  large?: boolean;
}) {
  const { state, now } = useSelectionClock(catalog);
  const date =
    catalog.settings.opens_at &&
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(catalog.settings.opens_at));
  const remaining = catalog.settings.opens_at
    ? Math.max(
        0,
        Math.floor((Date.parse(catalog.settings.opens_at) - now) / 1000),
      )
    : 0;
  return (
    <div className={`opening-status ${large ? "opening-large" : ""}`}>
      <p className="opening-title">
        {state === "open"
          ? "Topic selection is open"
          : state === "paused"
            ? "Topic selection is paused"
            : state === "scheduled"
              ? "Topic selection opens"
              : "Topic selection opens soon"}
      </p>
      {state === "scheduled" && (
        <>
          <p className="opening-date">{date} IST</p>
          <p
            className="countdown"
            aria-label="Time until topic selection opens"
          >
            <span>
              {Math.floor(remaining / 86400)}
              <small>days</small>
            </span>
            <span>
              {String(Math.floor(remaining / 3600) % 24).padStart(2, "0")}
              <small>hours</small>
            </span>
            <span>
              {String(Math.floor(remaining / 60) % 60).padStart(2, "0")}
              <small>minutes</small>
            </span>
            <span>
              {String(remaining % 60).padStart(2, "0")}
              <small>seconds</small>
            </span>
          </p>
        </>
      )}
      {state === "unscheduled" && (
        <p>
          The organizer will announce the opening date. You can register your
          team now.
        </p>
      )}
      {state === "paused" && (
        <p>
          Your current selection is saved. Check back for the organizer’s next
          update.
        </p>
      )}
      {state === "open" && (
        <p>
          Have your team key ready. Topics are assigned first come, first
          served.
        </p>
      )}
    </div>
  );
}

export function SlotCount({ topic }: { topic: Topic }) {
  const full = topic.occupied !== null && topic.occupied >= topic.max_teams;
  return (
    <div
      className={`slot-count ${full ? "is-full" : ""}`}
      aria-label={`${topic.occupied ?? "Unknown"} of ${topic.occupied === null ? "unknown" : topic.max_teams} team slots occupied`}
    >
      <strong>
        {topic.occupied ?? "—"}
        <span>/{topic.occupied === null ? "—" : topic.max_teams}</span>
      </strong>
      <small>
        {topic.occupied === null
          ? "Unavailable"
          : full
            ? "Full"
            : "teams registered"}
      </small>
    </div>
  );
}

export function TopicExplorer({
  initial,
  compact = false,
}: {
  initial: Catalog;
  compact?: boolean;
}) {
  const { catalog, stale, refresh } = useCatalog(initial);
  const [category, setCategory] = useState<Category | "All">(
    compact ? "Memory" : "All",
  );
  const [query, setQuery] = useState("");
  const categories: (Category | "All")[] = compact
    ? ["Memory", "Storage", "Security"]
    : ["All", "Memory", "Storage", "Security"];
  const filtered = catalog.topics.filter(
    (t) =>
      (category === "All" || t.category === category) &&
      `${t.title} ${t.coverage.join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <div className="topic-explorer">
      <SourceNotice source={catalog.source} />
      <div className="topic-tools">
        <div
          className="category-tabs"
          role="group"
          aria-label="Filter topics by area"
        >
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
              <span>
                {c === "All"
                  ? catalog.topics.length
                  : catalog.topics.filter((t) => t.category === c).length}
              </span>
            </button>
          ))}
        </div>
        {!compact && (
          <label className="topic-search">
            <span className="sr-only">Search topics</span>
            <input
              type="search"
              placeholder="Search the syllabus"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        )}
      </div>
      <table className="topic-table">
        <caption className="sr-only">
          {compact ? category : "All"} topics and occupied team slots
        </caption>
        <thead>
          <tr>
            <th scope="col">Topic & coverage</th>
            <th scope="col">Teams</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((topic) => (
            <tr key={topic.id}>
              <td>
                <strong className="topic-title">{topic.title}</strong>
                <p>{topic.coverage.join(" · ")}</p>
                <span className="breadth">
                  {topic.category} topic · Breadth {topic.weightage}/3 (
                  {topic.weightage === 3 ? "broad" : "moderate"} coverage)
                </span>
              </td>
              <td>
                <SlotCount topic={topic} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filtered.length === 0 && (
        <p className="empty-state">
          No topics match that search. Try another term or area.
        </p>
      )}
      <div className="list-foot">
        <p>
          {stale
            ? "Counts are unavailable. Refresh the page to try again."
            : "Counts were loaded with this page. Refresh to check availability."}
        </p>
        {compact ? (
          <Link prefetch={false} href="/topics" className="text-link">
            View all 12 topics
          </Link>
        ) : (
          <button
            className="text-button"
            type="button"
            onClick={() => void refresh()}
          >
            Refresh counts
          </button>
        )}
      </div>
    </div>
  );
}
