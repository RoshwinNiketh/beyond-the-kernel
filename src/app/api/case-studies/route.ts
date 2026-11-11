import { getCaseStudyRegistry, rpc } from "@/lib/database";
import { failure, json, parseBody, rateLimit } from "@/lib/http";
import { caseStudySchema, type CaseStudy } from "@/lib/case-studies";

export const dynamic = "force-dynamic";

export async function GET() {
  const registry = await getCaseStudyRegistry();
  return registry.source === "unavailable"
    ? json(
        {
          ...registry,
          error:
            "The registration service is unavailable. Please try again shortly.",
        },
        503,
      )
    : json(registry);
}

export async function POST(request: Request) {
  try {
    const input = await parseBody(request, caseStudySchema);
    await rateLimit(request, "case-study-register", 30, 600);
    const registration = await rpc<CaseStudy>("register_case_study", {
      p_register_number: input.register_number,
      p_name: input.name,
      p_topic: input.topic,
    });
    return json({ registration }, 201);
  } catch (error) {
    return failure(error);
  }
}
