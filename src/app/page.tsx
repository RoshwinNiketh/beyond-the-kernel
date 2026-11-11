import Image from "next/image";
import Link from "next/link";
import { getCatalog } from "@/lib/database";
import { OpeningStatus, TopicExplorer } from "@/components/catalog";
import { Allocator } from "@/components/allocator";
import { ArrowIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function Home() {
  const catalog = await getCatalog();
  return (
    <main id="main" className="home-main">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <h1 id="home-title">
            Beyond
            <br />
            the Kernel.
          </h1>
          <p className="hero-description">
            An Operating Systems class activity.
            <br />
            Go beneath the interface. Understand the systems behind everything
            you run.
          </p>
          <div className="hero-actions">
            <Link prefetch={false} href="/register" className="button">
              Register your team <ArrowIcon />
            </Link>
            <Link prefetch={false} href="/topics" className="text-link">
              Explore the topics <ArrowIcon />
            </Link>
          </div>
          <p className="hero-meta">
            Units 4 & 5 <span aria-hidden="true">/</span> 12 topics{" "}
            <span aria-hidden="true">/</span> 1–5 members per team
          </p>
        </div>
        <aside className="activity-desk" aria-label="Your activity paths">
          <div className="desk-heading">
            <span>Your next step</span>
            <span className="desk-indicator" aria-hidden="true" />
          </div>
          <div className="desk-team">
            <h2>Working as a team?</h2>
            <p>
              Get your people together, save your team key, then claim a topic
              when selection opens.
            </p>
            <OpeningStatus catalog={catalog} />
            <Link prefetch={false} href="/register-topic" className="text-link">
              Have a key? Choose your topic <ArrowIcon />
            </Link>
          </div>
          <div className="desk-individual">
            <h2>A case of your own.</h2>
            <p>
              Unit V OS Security. Individual case-study registration is open.
            </p>
            <Link prefetch={false} href="/case-studies" className="text-link">
              Register your case study <ArrowIcon />
            </Link>
          </div>
        </aside>
      </section>

      <section
        className="subject-banner"
        aria-label="The subject behind the activity"
      >
        <Image
          src="/images/woven-memory.jpg"
          alt="Copper wires threaded through the ferrite cores of a magnetic-core memory array"
          fill
          priority
          sizes="(max-width: 1200px) 100vw, 1200px"
        />
        <div className="subject-caption">
          <p>Memory. Storage. Security.</p>
          <span>From physical circuits to virtual worlds.</span>
        </div>
      </section>

      <section
        className="home-topics section-pad"
        aria-labelledby="topics-heading"
      >
        <div className="section-heading">
          <div>
            <h2 id="topics-heading">Find your territory.</h2>
            <p>
              Twelve topics from Units 4 and 5. Find the one you want to
              understand well enough to explain.
            </p>
          </div>
          <Link prefetch={false} href="/topics" className="text-link">
            View the full guide <ArrowIcon />
          </Link>
        </div>
        <TopicExplorer initial={catalog} compact />
      </section>

      <section
        id="experiment"
        className="experiment-section section-pad"
        aria-labelledby="experiment-title"
      >
        <div className="experiment-copy">
          <h2 id="experiment-title">Space is a decision.</h2>
          <p>
            A process needs five pages. Memory has twelve free frames. So why
            can’t it fit?
          </p>
          <p>
            Meet fragmentation. Try contiguous allocation, then switch to
            paging. Same memory. A different decision.
          </p>
          <Link prefetch={false} className="text-link" href="/topics">
            One of your twelve topics <ArrowIcon />
          </Link>
          <small>This experiment is separate from team registration.</small>
        </div>
        <Allocator />
      </section>

      <section
        className="participate-section section-pad"
        aria-labelledby="participate-title"
      >
        <div className="section-heading">
          <div>
            <h2 id="participate-title">From team to topic.</h2>
            <p>Get your people together. The rest starts with a key.</p>
          </div>
          <Link prefetch={false} href="/register" className="text-link">
            Start registration <ArrowIcon />
          </Link>
        </div>
        <ol className="journey">
          <li>
            <h3>Assemble your team.</h3>
            <p>
              Register 1–5 members with names and register numbers. The first
              member is the team leader.
            </p>
          </li>
          <li>
            <h3>Keep the key.</h3>
            <p>
              Save your eight-character team key. It’s your pass to topic
              selection. Keep it within your team.
            </p>
          </li>
          <li>
            <h3>Make your move.</h3>
            <p>
              When the portal opens, choose an available topic. You can switch
              while selection stays open.
            </p>
          </li>
        </ol>
      </section>

      <section className="faq-section section-pad" aria-labelledby="faq-title">
        <div>
          <h2 id="faq-title">Before you begin.</h2>
          <p>A few things worth knowing.</p>
        </div>
        <div className="faq-list">
          <details>
            <summary>Can I register on my own?</summary>
            <p>
              Yes. Teams can have one to five members. Member 1 is the team
              leader.
            </p>
          </details>
          <details>
            <summary>Can two teams choose the same topic?</summary>
            <p>
              When the organizer sets a topic’s capacity to two, yes. The topic
              guide shows occupied slots against capacity, such as 1/2.
            </p>
          </details>
          <details>
            <summary>Can we change our topic?</summary>
            <p>
              Yes, while the portal is open. Your old topic is released only
              after your new topic is successfully reserved.
            </p>
          </details>
          <details>
            <summary>What if we lose our key?</summary>
            <p>
              Contact the organizer. After verifying your team, they can
              retrieve your key.
            </p>
          </details>
        </div>
      </section>
    </main>
  );
}
