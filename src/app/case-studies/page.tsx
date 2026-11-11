import type { Metadata } from "next";
import { getCaseStudyRegistry } from "@/lib/database";
import { CaseStudyRegistryView } from "@/components/case-study-registry";
import { PageTrail } from "@/components/page-trail";

export const metadata: Metadata = {
  title: "OS Security Case Studies",
  description:
    "Register your individual Unit V OS security case study and browse the topics already claimed by your classmates.",
};
export const dynamic = "force-dynamic";

export default async function CaseStudies() {
  const registry = await getCaseStudyRegistry();
  return (
    <main id="main" className="inner-main case-main">
      <PageTrail current="Case studies" />
      <header className="case-intro">
        <h1>
          Your case.
          <br />
          Your analysis.
        </h1>
        <div>
          <p>OS Security Case Study · Unit V</p>
          <p>
            Choose a case worth investigating. Register it here, then build your
            own argument for a safer operating system.
          </p>
        </div>
      </header>
      <CaseStudyRegistryView initial={registry} />
    </main>
  );
}
