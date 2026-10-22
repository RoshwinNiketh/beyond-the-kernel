"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { registrationSchema } from "@/lib/validation";
import type { Catalog, Member } from "@/lib/types";
import { SourceNotice } from "./catalog";

export function RegisterForm({ source }: { source: Catalog["source"] }) {
  const [members, setMembers] = useState<Member[]>([
    { name: "", register_number: "" },
  ]);
  const [teamName, setTeamName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ key: string; name: string } | null>(
    null,
  );
  const [copyMessage, setCopyMessage] = useState("");
  function updateMember(index: number, field: keyof Member, value: string) {
    setMembers((previous) =>
      previous.map((member, i) =>
        i === index ? { ...member, [field]: value } : member,
      ),
    );
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const parsed = registrationSchema.safeParse({
      team_name: teamName,
      members,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error);
      setResult({ key: body.key, name: body.team.team_name });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not submit your team. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function copyKey() {
    try {
      await navigator.clipboard.writeText(result!.key);
      setCopyMessage("Key copied.");
    } catch {
      setCopyMessage(
        "Select the key above and copy it, or download your team pass.",
      );
    }
  }
  function downloadKey() {
    const blob = new Blob(
      [
        `Beyond the Kernel\nTeam: ${result!.name}\nTeam key: ${result!.key}\n\nKeep this key within your team. Use it on the Register Topic page when selection opens.\n`,
      ],
      { type: "text/plain;charset=utf-8" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "beyond-the-kernel-team-pass.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  if (result)
    return (
      <div className="team-pass" role="status">
        <p className="pass-intro">Your team is registered.</p>
        <h2>{result.name}</h2>
        <p>This is your team key. Save it before leaving this page.</p>
        <output className="team-key" aria-label="Your team key">
          {result.key}
        </output>
        <div className="pass-actions">
          <button className="button" type="button" onClick={copyKey}>
            Copy key
          </button>
          <button className="text-button" type="button" onClick={downloadKey}>
            Download team pass
          </button>
        </div>
        {copyMessage && <p aria-live="polite">{copyMessage}</p>}
        <p>
          Only share this key with your teammates. If you lose it, contact the
          organizer.
        </p>
        <Link className="text-link" href="/register-topic">
          Continue to topic registration
        </Link>
      </div>
    );
  return (
    <>
      <SourceNotice source={source} />
      <form onSubmit={submit} className="registration-form">
        <fieldset disabled={busy || source === "unavailable"}>
          <legend className="sr-only">Team registration</legend>
          <label className="field team-name-field">
            Team name
            <input
              name="team_name"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              required
              minLength={2}
              maxLength={60}
              placeholder="A name worth remembering"
              autoComplete="off"
            />
          </label>
          <div className="members-heading">
            <h2>Your people</h2>
            <span>{members.length} of 5 members</span>
          </div>
          <div className="member-fields">
            {members.map((member, i) => (
              <fieldset key={i} className="member-fieldset">
                <legend>
                  {i === 0 ? "Member 1 · Team leader" : `Member ${i + 1}`}
                </legend>
                <div className="member-inputs">
                  <label className="field">
                    Full name
                    <input
                      name={`member_${i}_name`}
                      value={member.name}
                      onChange={(e) => updateMember(i, "name", e.target.value)}
                      required
                      minLength={2}
                      maxLength={80}
                      autoComplete="off"
                      placeholder="As on your college records"
                    />
                  </label>
                  <label className="field">
                    Register number
                    <input
                      name={`member_${i}_register`}
                      value={member.register_number}
                      onChange={(e) =>
                        updateMember(i, "register_number", e.target.value)
                      }
                      required
                      maxLength={32}
                      pattern="[A-Za-z0-9/\-]+"
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      placeholder="Your register number"
                    />
                  </label>
                </div>
                {i > 0 && (
                  <button
                    type="button"
                    className="remove-member text-button"
                    aria-label={`Remove member ${i + 1}`}
                    onClick={() =>
                      setMembers((previous) =>
                        previous.filter((_, j) => i !== j),
                      )
                    }
                  >
                    Remove member
                  </button>
                )}
              </fieldset>
            ))}
          </div>
          {members.length < 5 && (
            <button
              type="button"
              className="add-member"
              onClick={() =>
                setMembers((previous) => [
                  ...previous,
                  { name: "", register_number: "" },
                ])
              }
            >
              + Add a teammate
            </button>
          )}
          <p className="form-note">
            Check every register number before submitting. A student can belong
            to only one team. Contact the organizer for corrections afterward.
          </p>
          <label className="consent">
            <input type="checkbox" required name="confirmed" />
            <span>
              Our team details are correct, and our teammates agree to share
              them with the activity organizer.
            </span>
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="button submit-button">
            {busy ? "Registering your team…" : "Register team"}
          </button>
        </fieldset>
      </form>
    </>
  );
}
