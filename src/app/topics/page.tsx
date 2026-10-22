import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/database";
import { TopicExplorer } from "@/components/catalog";
export const metadata: Metadata = { title: "All Topics" };
export const dynamic = "force-dynamic";
export default async function Topics() {
  const catalog = await getCatalog();
  return (
    <main id="main" className="inner-main">
      <div className="page-intro">
        <h1>All topics</h1>
        <p>
          Your guide to the twelve topics. Explore the coverage, find your
          interest, and check how many teams have registered.
        </p>
      </div>
      <aside className="guide-note">
        <p>
          <strong>Read the count.</strong>{" "}
          <span>
            0/1 means one free slot. 1/2 means one of two slots is taken. Full
            topics stay visible here.
          </span>
        </p>
        <p>
          <strong>Read the breadth.</strong>{" "}
          <span>
            2 is moderate; 3 is broad. This describes content availability, not
            marks or difficulty.
          </span>
        </p>
      </aside>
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
