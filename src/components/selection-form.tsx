"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { Catalog, Team } from "@/lib/types";
import { keySchema } from "@/lib/validation";
import {
  OpeningStatus,
  SlotCount,
  SourceNotice,
  useCatalog,
  useSelectionClock,
} from "./catalog";

export function SelectionForm({ initial }: { initial: Catalog }) {
  const { catalog, stale, refresh } = useCatalog(initial);
  const { state } = useSelectionClock(catalog);
  const [team, setTeam] = useState<Team | null>(null);
  const [checking, setChecking] = useState(true);
  const [key, setKey] = useState("");
  const [selected, setSelected] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const open = state === "open" && catalog.source !== "unavailable";
  useEffect(() => {
    let active = true;
    fetch("/api/session", { cache: "no-store" })
      .then(async (response) => {
        if (response.ok) {
          const data = await response.json();
          if (active) setTeam(data.team);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const parsed = keySchema.safeParse({ key });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setTeam(data.team);
      setKey("");
      await refresh();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not sign in. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/session", { method: "DELETE" });
      if (!response.ok)
        throw new Error("Could not sign out. Please try again.");
      setTeam(null);
      setSelected("");
      setMessage("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not sign out.");
    } finally {
      setBusy(false);
    }
  }
  async function choose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/selection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic_id: selected }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) setTeam(null);
        throw new Error(data.error);
      }
      setTeam(data.team);
      setSelected("");
      setMessage(
        "Your topic is confirmed. You can switch to another available topic while selection stays open.",
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not reserve the topic. Please try again.",
      );
    } finally {
      await refresh();
      setBusy(false);
    }
  }
  const available = catalog.topics.filter(
    (t) =>
      t.occupied !== null &&
      t.occupied < t.max_teams &&
      t.id !== team?.topic_id,
  );
  const current = catalog.topics.find((t) => t.id === team?.topic_id);
  return (
    <div className="selection-flow">
      <SourceNotice source={catalog.source} />
      <div className="selection-opening">
        <OpeningStatus catalog={catalog} large />
      </div>
      {checking ? (
        <p className="loading-state" role="status">
          Checking your team session…
        </p>
      ) : !team ? (
        <div className="key-entry">
          <h2>Your team’s pass</h2>
          <p>Enter the eight-character key from your team registration.</p>
          <form onSubmit={login}>
            <fieldset disabled={busy || !open}>
              <legend className="sr-only">Team sign in</legend>
              <label className="field">
                Team key
                <input
                  className="key-input"
                  name="team_key"
                  value={key}
                  onChange={(e) => setKey(e.target.value.toUpperCase())}
                  required
                  minLength={8}
                  maxLength={8}
                  placeholder="ABCDEFGH"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                />
              </label>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button className="button" type="submit">
                {busy ? "Checking key…" : "Enter with key"}
              </button>
            </fieldset>
          </form>
          <p className="form-note">
            Lost your key? Ask the organizer.
            <br />
            New here? <Link href="/register">Register your team first.</Link>
          </p>
        </div>
      ) : (
        <>
          <div className="signed-in-team">
            <div>
              <h2>{team.team_name}</h2>
              <p>
                Led by {team.leader_name} · {team.member_count}{" "}
                {team.member_count === 1 ? "member" : "members"}
              </p>
            </div>
            <button
              className="text-button"
              type="button"
              disabled={busy}
              onClick={() => void logout()}
            >
              Sign out
            </button>
          </div>
          <div className="current-selection">
            <p>Your current topic</p>
            {current ? (
              <>
                <h3>{current.title}</h3>
                <p>{current.coverage.join(" · ")}</p>
              </>
            ) : (
              <h3>No topic selected yet</h3>
            )}
          </div>
          {message && (
            <p className="success-message" role="status">
              {message}
            </p>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {open && (
            <form onSubmit={choose} className="topic-selection-form">
              <fieldset disabled={busy}>
                <legend>
                  <h2>{current ? "Make a switch" : "Choose your topic"}</h2>
                </legend>
                <p>
                  Only topics with free slots appear below.{" "}
                  {current
                    ? "Your current topic stays yours until a switch succeeds."
                    : "Your choice is saved when you confirm it."}
                </p>
                <div className="selection-options">
                  {available.map((topic) => (
                    <label
                      key={topic.id}
                      className={`topic-option ${selected === topic.id ? "chosen" : ""}`}
                    >
                      <input
                        type="radio"
                        name="topic"
                        value={topic.id}
                        checked={selected === topic.id}
                        onChange={() => setSelected(topic.id)}
                        required
                      />
                      <div>
                        <h3>{topic.title}</h3>
                        <p>{topic.coverage.join(" · ")}</p>
                        <span className="breadth">
                          {topic.category} / Content breadth {topic.weightage}/3
                        </span>
                      </div>
                      <SlotCount topic={topic} />
                    </label>
                  ))}
                </div>
                {available.length === 0 ? (
                  <p className="empty-state">
                    {current
                      ? "There are no other free topics right now. Your current topic is saved."
                      : "All topic slots are currently filled. Please contact the organizer."}
                  </p>
                ) : (
                  <div className="selection-confirm">
                    <p>
                      {selected && available.some((t) => t.id === selected)
                        ? catalog.topics.find((t) => t.id === selected)?.title
                        : "Select a topic above to continue."}
                    </p>
                    <button
                      type="submit"
                      className="button"
                      disabled={
                        !available.some((t) => t.id === selected) || busy
                      }
                    >
                      {busy
                        ? "Saving selection…"
                        : current
                          ? "Confirm switch"
                          : "Confirm topic"}
                    </button>
                  </div>
                )}
              </fieldset>
            </form>
          )}
          {stale && (
            <p className="form-note" role="status">
              Live updates are unavailable. Availability will be checked again
              when you confirm.
            </p>
          )}
        </>
      )}
    </div>
  );
}
