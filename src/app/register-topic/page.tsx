import type { Metadata } from "next";
import { getCatalog } from "@/lib/database";
import { SelectionForm } from "@/components/selection-form";
import { PageTrail } from "@/components/page-trail";
export const metadata: Metadata = { title: "Register Topic" };
export const dynamic = "force-dynamic";
export default async function RegisterTopic() {
  const catalog = await getCatalog();
  return (
    <main id="main" className="inner-main selection-main">
      <PageTrail current="Choose topic" />
      <div className="page-intro">
        <h1>Claim your topic</h1>
        <p>Bring your team key. Choose an available topic. Make it yours.</p>
      </div>
      <SelectionForm initial={catalog} />
    </main>
  );
}
