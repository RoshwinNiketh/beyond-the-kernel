import "server-only";
import { createClient } from "@supabase/supabase-js";
import topics from "@/data/topics.json";
import type { Catalog } from "./types";
import type { CaseStudy, CaseStudyRegistry } from "./case-studies";

export class AppError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export const localMode = () =>
  process.env.NODE_ENV !== "production" && process.env.LOCAL_DEMO === "true";
export const configured = () =>
  Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);

export async function rpc<T>(
  name: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  if (localMode()) {
    const { localRpc } = await import("./local-database");
    try {
      return await localRpc<T>(name, args);
    } catch (error) {
      throw translateError(
        error instanceof Error ? error.message : "Database error",
      );
    }
  }
  if (!configured())
    throw new AppError(
      "Registration is being prepared. Please check back shortly.",
      503,
    );
  const db = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await db.rpc(name, args);
  if (error) throw translateError(error.message);
  return data as T;
}

function translateError(message: string) {
  const known: [string, string, number][] = [
    [
      "CASE_STUDY_REGISTER_TAKEN",
      "This register number already has a case study. Contact the organizer for corrections.",
      409,
    ],
    [
      "CASE_STUDY_TOPIC_TAKEN",
      "This topic is already registered. Check the registry and choose a different case.",
      409,
    ],
    [
      "CASE_STUDY_INVALID",
      "Check your register number, name and topic before submitting.",
      400,
    ],
    [
      "TEAM_NAME_TAKEN",
      "That team name is already registered. Choose another name.",
      409,
    ],
    [
      "REGISTER_NUMBER_TAKEN",
      "One of these register numbers already belongs to a team. Contact the organizer if this is a mistake.",
      409,
    ],
    [
      "INVALID_KEY",
      "That key did not match a team. Check the characters and try again.",
      401,
    ],
    [
      "INVALID_TEAM",
      "Your session has expired. Sign in with your team key again.",
      401,
    ],
    [
      "TOPIC_FULL",
      "That topic was just filled. Your previous selection is safe. Please choose another topic.",
      409,
    ],
    ["TOPIC_NOT_FOUND", "That topic is no longer available.", 404],
    [
      "SELECTION_LOCKED",
      "Topic selection is not open. Check the opening time and try again.",
      403,
    ],
    [
      "INVALID_REGISTRATION",
      "Check the team and member details before submitting.",
      400,
    ],
  ];
  for (const [match, friendly, status] of known)
    if (message.includes(match)) return new AppError(friendly, status);
  if (message.includes("teams_team_key_key"))
    return new AppError("Please submit again to generate a new team key.", 409);
  return new AppError(
    "We could not reach the registration service. Please try again shortly.",
    503,
  );
}

export async function getCaseStudyRegistry(): Promise<CaseStudyRegistry> {
  try {
    return {
      registrations: await rpc<CaseStudy[]>("case_study_registry"),
      source: localMode() ? "local" : "supabase",
    };
  } catch {
    return { registrations: null, source: "unavailable" };
  }
}

export async function getCatalog(): Promise<Catalog> {
  try {
    const data = await rpc<Omit<Catalog, "source">>("public_catalog");
    return { ...data, source: localMode() ? "local" : "supabase" };
  } catch {
    return {
      topics: topics.map((t) => ({
        ...t,
        category: t.category as Catalog["topics"][number]["category"],
        occupied: null,
      })),
      settings: { opens_at: null, selection_enabled: true },
      server_time: new Date().toISOString(),
      source: "unavailable",
    };
  }
}
