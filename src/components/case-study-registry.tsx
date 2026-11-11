"use client";

import { useState, type FormEvent } from "react";
import {
  caseStudySchema,
  registryRows,
  similarCaseStudies,
  topicKey,
  type CaseStudy,
  type CaseStudyRegistry,
  type CaseStudySort,
  type SortDirection,
} from "@/lib/case-studies";

const columns: { key: CaseStudySort; label: string }[] = [
  { key: "register_number", label: "Register Number" },
  { key: "name", label: "Name" },
  { key: "topic", label: "Topic" },
];

export function CaseStudyRegistryView({
  initial,
}: {
  initial: CaseStudyRegistry;
}) {
  const [registry, setRegistry] = useState(initial);
  const [draft, setDraft] = useState<CaseStudy>({
    register_number: "",
    name: "",
    topic: "",
  });
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [stale, setStale] = useState(initial.source === "unavailable");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState<CaseStudy | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<CaseStudySort>("register_number");
  const [direction, setDirection] = useState<SortDirection>("ascending");
  const entries = registry.registrations ?? [];
  const rows = registryRows(entries, search, sort, direction);
  const exact =
    topicKey(draft.topic) &&
    entries.find((entry) => topicKey(entry.topic) === topicKey(draft.topic));
  const similar = similarCaseStudies(draft.topic, entries);

  async function refresh() {
    setRefreshing(true);
    try {
      const response = await fetch("/api/case-studies", { cache: "no-store" });
      const body: CaseStudyRegistry = await response.json();
      if (!response.ok || !Array.isArray(body.registrations))
        throw new Error("Unavailable");
      setRegistry(body);
      setStale(false);
      setNotice("Registrations refreshed.");
    } catch {
      setStale(true);
      setNotice(
        "Could not refresh registrations. Any displayed entries are the last loaded copy. Try Refresh registrations again.",
      );
    } finally {
      setRefreshing(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const parsed = caseStudySchema.safeParse(draft);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/case-studies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = await response.json();
      if (!response.ok) {
        setError(
          body.error || "Could not register your case study. Please try again.",
        );
        if (response.status === 409) await refresh();
        return;
      }
      const registration: CaseStudy = body.registration;
      setSaved(registration);
      setSearch("");
      setRegistry((previous) => ({
        ...previous,
        registrations: previous.registrations && [
          ...previous.registrations.filter(
            (entry) => entry.register_number !== registration.register_number,
          ),
          registration,
        ],
      }));
      await refresh();
    } catch {
      setError(
        "Could not confirm your registration. Refresh the registry before retrying; your details are still here.",
      );
    } finally {
      setBusy(false);
    }
  }

  function changeSort(column: CaseStudySort) {
    setDirection(
      column === sort && direction === "ascending" ? "descending" : "ascending",
    );
    setSort(column);
  }

  return (
    <>
      {registry.source === "local" && (
        <p className="source-notice">
          Local preview. These registrations stay on this computer, separate
          from the class registry.
        </p>
      )}
      <section
        className="case-registration"
        aria-label="Register an individual case study"
      >
        <div className="case-form-panel">
          {saved ? (
            <div className="case-confirmation" role="status">
              <span className="case-check" aria-hidden="true">
                ✓
              </span>
              <h2>Your case is registered.</h2>
              <p>
                {saved.name} · {saved.register_number}
              </p>
              <p className="case-saved-topic">{saved.topic}</p>
              <p>
                Keep this title for your written report and viva. Contact the
                organizer if you need a correction.
              </p>
              <a className="button" href="#case-registry">
                View the registry <span aria-hidden="true">↓</span>
              </a>
            </div>
          ) : (
            <form onSubmit={submit} aria-describedby="case-privacy">
              <h2>Make it yours.</h2>
              <p className="case-form-intro">
                One student. One distinct case. Start with your details.
              </p>
              <fieldset disabled={busy}>
                <legend className="sr-only">
                  Individual case-study registration
                </legend>
                <div className="case-identity-fields">
                  <label className="field">
                    Register Number
                    <input
                      name="register_number"
                      value={draft.register_number}
                      onChange={(event) =>
                        setDraft({
                          ...draft,
                          register_number: event.target.value,
                        })
                      }
                      required
                      maxLength={32}
                      pattern="[A-Za-z0-9/\-]+"
                      autoCapitalize="characters"
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="Your college register number"
                    />
                  </label>
                  <label className="field">
                    Name
                    <input
                      name="name"
                      value={draft.name}
                      onChange={(event) =>
                        setDraft({ ...draft, name: event.target.value })
                      }
                      required
                      minLength={2}
                      maxLength={80}
                      autoComplete="name"
                      placeholder="As on your college records"
                    />
                  </label>
                </div>
                <label className="field">
                  Topic
                  <textarea
                    name="topic"
                    value={draft.topic}
                    onChange={(event) =>
                      setDraft({ ...draft, topic: event.target.value })
                    }
                    required
                    minLength={10}
                    maxLength={240}
                    rows={3}
                    aria-describedby="case-topic-help case-topic-feedback"
                    placeholder="Name the real-world incident or scenario you will analyse"
                  />
                </label>
                <p id="case-topic-help" className="case-field-help">
                  Be specific about the incident, system, or scenario. “OS
                  security” alone is too broad. Browse the registry before
                  submitting.
                </p>
                <div id="case-topic-feedback" aria-live="polite">
                  {exact ? (
                    <p className="case-warning">
                      This title is already registered by {exact.name} (
                      {exact.register_number}). Choose a different case, or
                      refresh if the registry has changed.
                    </p>
                  ) : similar.length > 0 ? (
                    <div className="case-warning">
                      <p>
                        <strong>These titles look similar.</strong> Check
                        whether your underlying case is already taken. This is a
                        wording comparison, not a conceptual check; you can
                        continue if your case is distinct.
                      </p>
                      <ul>
                        {similar.map((entry) => (
                          <li key={entry.register_number}>
                            {entry.topic} <span>— {entry.name}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
                <p id="case-privacy" className="case-privacy">
                  Your register number, name, and topic will appear publicly in
                  the registry below. One entry per register number; contact the
                  organizer for corrections.
                </p>
                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                <button type="submit" className="button case-submit">
                  {busy ? "Registering your case…" : "Register my case study"}
                  <span aria-hidden="true">↗</span>
                </button>
              </fieldset>
            </form>
          )}
        </div>
        <aside className="case-brief">
          <h2>
            Real case.
            <br />
            Clear reasoning.
          </h2>
          <p>
            Choose a real-world security incident or a concrete scenario.
            Identify what went wrong, analyse the vulnerabilities, and justify
            the OS mechanisms that would address them.
          </p>
          <p>
            Pick your own topic. Registration is first come, first served. Each
            student needs a different case, even when two titles are worded
            differently.
          </p>
          <a className="text-link" href="#case-registry">
            Check registered topics <span aria-hidden="true">↓</span>
          </a>
          <div className="case-deliverables">
            <p>
              <strong>4–5 pages</strong>Individual written report
            </p>
          </div>
        </aside>
      </section>

      <section
        id="case-registry"
        className="case-registry"
        aria-labelledby="case-registry-title"
      >
        <div className="case-registry-heading">
          <div>
            <h2 id="case-registry-title">Registered case studies</h2>
            <p>
              {registry.registrations === null
                ? "Registration count unavailable"
                : `${entries.length} ${entries.length === 1 ? "student has" : "students have"} registered a case study`}
            </p>
          </div>
          <button
            className="button secondary-button"
            type="button"
            disabled={refreshing || busy}
            onClick={refresh}
          >
            {refreshing ? "Refreshing…" : "Refresh registrations"}
          </button>
        </div>
        <div className="case-registry-toolbar">
          <label className="field">
            Search registrations
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Register number, name, or topic"
            />
          </label>
          <p>
            Sort using any column heading.
            <br />
            New registrations appear when you refresh.
          </p>
        </div>
        <p className="case-refresh-notice" role="status">
          {notice ||
            (stale
              ? "The registry is unavailable. Please refresh before choosing a topic."
              : "Loaded on page entry. Refresh to check for new registrations.")}
        </p>
        {registry.registrations === null ? (
          <div className="case-empty">
            We couldn’t load the registry. This does not mean there are no
            registrations. Use Refresh registrations to try again.
          </div>
        ) : (
          <div
            className="case-table-wrap"
            tabIndex={0}
            role="region"
            aria-label="Registered case studies, scroll horizontally on small screens"
            aria-busy={refreshing}
          >
            <table className="case-table">
              <caption className="sr-only">
                Registered students and their case-study topics. Sorted by{" "}
                {columns.find((column) => column.key === sort)?.label},{" "}
                {direction}.
              </caption>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      aria-sort={sort === column.key ? direction : "none"}
                    >
                      <button
                        type="button"
                        onClick={() => changeSort(column.key)}
                      >
                        {column.label}
                        <span aria-hidden="true">
                          {sort === column.key
                            ? direction === "ascending"
                              ? "↑"
                              : "↓"
                            : "↕"}
                        </span>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((entry) => (
                  <tr
                    key={entry.register_number}
                    className={
                      entry.register_number === saved?.register_number
                        ? "case-new-entry"
                        : undefined
                    }
                  >
                    <td>
                      {entry.register_number}
                      {entry.register_number === saved?.register_number && (
                        <span className="case-your-entry">
                          Your registration
                        </span>
                      )}
                    </td>
                    <td>{entry.name}</td>
                    <td>{entry.topic}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && (
              <p className="case-empty">
                {entries.length === 0
                  ? "No case studies registered yet. Be the first to claim yours."
                  : "No registrations match your search."}
              </p>
            )}
          </div>
        )}
      </section>
    </>
  );
}
