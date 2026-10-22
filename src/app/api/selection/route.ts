import { rpc } from "@/lib/database";
import { failure, json, parseBody, rateLimit, sessionTeam } from "@/lib/http";
import { selectionSchema } from "@/lib/validation";
import type { Team } from "@/lib/types";
export async function POST(request: Request) {
  try {
    const input = await parseBody(request, selectionSchema);
    const id = await sessionTeam();
    await rateLimit(request, "selection", 120, 600);
    return json({
      team: await rpc<Team>("choose_topic", {
        p_team: id,
        p_topic: input.topic_id,
      }),
    });
  } catch (error) {
    return failure(error);
  }
}
