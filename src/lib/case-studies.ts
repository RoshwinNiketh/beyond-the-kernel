import { z } from "zod";
import { memberSchema } from "./validation";

export type CaseStudy = {
  register_number: string;
  name: string;
  topic: string;
};
export type CaseStudyRegistry = {
  registrations: CaseStudy[] | null;
  source: "local" | "supabase" | "unavailable";
};
export type CaseStudySort = keyof CaseStudy;
export type SortDirection = "ascending" | "descending";

const compact = (value: string) => value.trim().replace(/\s+/gu, " ");
export const caseStudySchema = memberSchema.extend({
  name: z.preprocess(
    (value) => (typeof value === "string" ? compact(value) : value),
    memberSchema.shape.name,
  ),
  topic: z
    .string()
    .transform(compact)
    .pipe(
      z
        .string()
        .min(10, "Describe your specific case in at least 10 characters.")
        .max(240, "Keep your topic to 240 characters or fewer.")
        .refine(
          (value) => topicKey(value).length > 0,
          "Enter a topic with letters or numbers.",
        ),
    ),
});

// Keep these semantics aligned with public.case_study_topic_key in Postgres.
export function topicKey(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const stopWords = new Set([
  "a",
  "an",
  "the",
  "of",
  "in",
  "on",
  "for",
  "to",
  "and",
  "with",
  "using",
  "case",
  "study",
  "os",
]);
function tokens(value: string) {
  return new Set(
    topicKey(value)
      .split(" ")
      .filter((word) => word.length > 1 && !stopWords.has(word)),
  );
}

export function similarCaseStudies(topic: string, registrations: CaseStudy[]) {
  const key = topicKey(topic);
  const words = tokens(topic);
  if (!key || words.size < 2) return [];
  return registrations
    .map((entry) => {
      const other = tokens(entry.topic);
      const shared = [...words].filter((word) => other.has(word)).length;
      return { entry, score: (2 * shared) / (words.size + other.size), shared };
    })
    .filter(
      ({ entry, score, shared }) =>
        topicKey(entry.topic) !== key && shared >= 2 && score >= 0.6,
    )
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.entry.register_number.localeCompare(b.entry.register_number),
    )
    .slice(0, 3)
    .map(({ entry }) => entry);
}

const collator = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});
export function registryRows(
  entries: CaseStudy[],
  search: string,
  column: CaseStudySort,
  direction: SortDirection,
) {
  const query = search.trim().toLowerCase();
  return entries
    .filter((entry) =>
      Object.values(entry).some((value) => value.toLowerCase().includes(query)),
    )
    .sort((a, b) => {
      const order = collator.compare(a[column], b[column]);
      return (
        (direction === "ascending" ? order : -order) ||
        collator.compare(a.register_number, b.register_number)
      );
    });
}
