import { z } from "zod";

export const KEY_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const name = z
  .string()
  .trim()
  .min(2, "Use at least 2 characters.")
  .max(80, "Use 80 characters or fewer.");
export const memberSchema = z.object({
  name,
  register_number: z
    .string()
    .trim()
    .toUpperCase()
    .min(1, "Enter a register number.")
    .max(32)
    .regex(/^[A-Z0-9/-]+$/, "Use letters, numbers, hyphens or slashes."),
});
export const registrationSchema = z
  .object({
    team_name: name.max(60).transform((v) => v.replace(/\s+/g, " ")),
    members: z.array(memberSchema).min(1).max(5),
  })
  .superRefine((value, ctx) => {
    const seen = new Set<string>();
    value.members.forEach((member, index) => {
      if (seen.has(member.register_number))
        ctx.addIssue({
          code: "custom",
          path: ["members", index, "register_number"],
          message: "Each member needs a different register number.",
        });
      seen.add(member.register_number);
    });
  });
export const keySchema = z.object({
  key: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-HJ-NP-Z2-9]{8}$/, "Enter your eight-character team key."),
});
export const selectionSchema = z.object({
  topic_id: z
    .string()
    .min(1)
    .max(80)
    .regex(/^[a-z-]+$/),
});

export function selectionState(
  settings: { opens_at: string | null; selection_enabled: boolean },
  now = Date.now(),
) {
  if (!settings.selection_enabled) return "paused" as const;
  if (!settings.opens_at) return "unscheduled" as const;
  return new Date(settings.opens_at).getTime() > now
    ? ("scheduled" as const)
    : ("open" as const);
}
