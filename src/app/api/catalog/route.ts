import { getCatalog } from "@/lib/database";
import { json } from "@/lib/http";
export const dynamic = "force-dynamic";
export async function GET() {
  return json(await getCatalog());
}
