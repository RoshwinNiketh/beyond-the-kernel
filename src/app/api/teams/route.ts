import { rpc } from "@/lib/database";
import {
  failure,
  json,
  newKey,
  parseBody,
  rateLimit,
  setSession,
} from "@/lib/http";
import { registrationSchema } from "@/lib/validation";
import type { Team } from "@/lib/types";
export async function POST(request: Request) {
  try {
    const input = await parseBody(request, registrationSchema);
    await rateLimit(request, "register", 30, 600);
    const key = newKey();
    const team = await rpc<Team>("register_team", {
      p_name: input.team_name,
      p_key: key,
      p_members: input.members,
    });
    await setSession(team.id);
    return json({ team, key }, 201);
  } catch (error) {
    return failure(error);
  }
}
