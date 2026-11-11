import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/database";
import { TopicExplorer } from "@/components/catalog";
import { PageTrail } from "@/components/page-trail";
export const metadata: Metadata = { title: "All Topics" };
export const dynamic = "force-dynamic";
export default async function Topics() {
  const catalog = await getCatalog();
  return (
    <main id="main" className="inner-main">
      <PageTrail current="Topic guide" />
      <div className="page-intro">
        <h1>All topics</h1>
        <p>
          Your guide to the twelve topics. Explore the coverage, find your
          interest, and check how many teams have registered.
        </p>
      </div>
      <TopicExplorer initial={catalog} />
      <div className="page-close">
        <p>Found your topic?</p>
        <Link prefetch={false} href="/register-topic" className="button">
          Register topic
        </Link>
      </div>
    </main>
  );
}
