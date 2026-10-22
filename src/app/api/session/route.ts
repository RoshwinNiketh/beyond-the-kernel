import { rpc } from "@/lib/database";
import {
  clearSession,
  failure,
  json,
  parseBody,
  rateLimit,
  requireOrigin,
  sessionTeam,
  setSession,
} from "@/lib/http";
import { keySchema } from "@/lib/validation";
import type { Team } from "@/lib/types";
export async function POST(request: Request) {
  try {
    const input = await parseBody(request, keySchema);
    await rateLimit(request, "login", 60, 900);
    const team = await rpc<Team>("authenticate_team", { p_key: input.key });
    await setSession(team.id);
    return json({ team });
  } catch (error) {
    return failure(error);
  }
}
export async function GET() {
  try {
    return json({
      team: await rpc<Team>("get_team", { p_team: await sessionTeam() }),
    });
  } catch (error) {
    return failure(error);
  }
}
export async function DELETE(request: Request) {
  try {
    requireOrigin(request);
    await clearSession();
    return json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}
