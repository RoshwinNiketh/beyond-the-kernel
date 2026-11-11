import Image from "next/image";
import Link from "next/link";
import { getCatalog } from "@/lib/database";
import { OpeningStatus, TopicExplorer } from "@/components/catalog";
import { Reveal } from "@/components/reveal";
import { Allocator } from "@/components/allocator";

export const dynamic = "force-dynamic";
export default async function Home() {
  const catalog = await getCatalog();
  return (
    <main id="main">
      <Reveal />
      <section className="monument-hero">
        <div className="hero-top">
          <p data-reveal>
            An Operating Systems class activity.
            <br />
            Build a team. Go beneath the interface.
          </p>
          <div data-reveal>
            <Link prefetch={false} href="/register" className="button">
              Register team <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
        <div className="monument-title">
          <h1>
            <span>Beyond</span>
            <span>the Kernel</span>
          </h1>
          <div className="hero-image-insert">
            <Image
              src="/images/woven-memory.jpg"
              alt="The dense copper weave of a magnetic-core memory array"
              fill
              priority
              sizes="(max-width: 700px) 26vw, 27vw"
            />
          </div>
        </div>
        <div className="hero-bottom">
          <p>
            12 topics. 1–5 minds per team.
            <br />
            One system, countless decisions.
          </p>
          <div>
            <OpeningStatus catalog={catalog} />
          </div>
          <a href="#experiment" className="scroll-link">
            Explore the system <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>
      <aside className="case-home-callout">
        <div>
          <h2>A case of your own.</h2>
          <p>
            Unit V OS Security · Individual case-study registration is open.
          </p>
        </div>
        <Link prefetch={false} href="/case-studies" className="button">
          Register your case <span aria-hidden="true">↗</span>
        </Link>
      </aside>
      <section id="experiment" className="experiment-section section-pad">
        <div className="experiment-copy">
          <h2 data-reveal>
            Space is
            <br />a decision.
          </h2>
          <p data-reveal>
            A process needs five pages. Memory has twelve free frames. So why
            can’t it fit?
          </p>
          <p data-reveal>
            Meet fragmentation. Try contiguous allocation, then switch to
            paging. Same memory. A different decision.
          </p>
          <Link
            prefetch={false}
            data-reveal
            className="text-link"
            href="/topics"
          >
            This is one of your twelve topics.
          </Link>
          <small>This experiment is separate from team registration.</small>
        </div>
        <div data-reveal>
          <Allocator />
        </div>
      </section>
      <section className="territory-section section-pad">
        <div className="section-heading">
          <h2 data-reveal>Choose your territory.</h2>
          <p data-reveal>
            Memory. Storage. Security.
            <br />
            The systems behind everything you run.
          </p>
        </div>
        <div className="territory-layout">
          <figure className="topic-plate" data-reveal>
            <Image
              src="/images/dec-memory.png"
              alt="An intricate DEC memory board, an early physical implementation of data storage"
              width={1920}
              height={1076}
              sizes="(max-width: 900px) 100vw, 38vw"
            />
            <figcaption>From physical circuits to virtual worlds.</figcaption>
            <p>
              Twelve topics, drawn from Units 4 and 5. Find the one you want to
              understand well enough to explain.
            </p>
            <Link
              prefetch={false}
              href="/topics"
              className="button secondary-button"
            >
              Explore all topics
            </Link>
          </figure>
          <TopicExplorer initial={catalog} compact />
        </div>
      </section>
      <section className="participate-section section-pad">
        <div className="section-heading">
          <h2 data-reveal>Find your place.</h2>
          <p data-reveal>
            Get your people together.
            <br />
            The rest starts with a key.
          </p>
        </div>
        <div className="journey-layout">
          <div className="journey-art">
            <Image
              data-reveal
              src="/images/apollo-memory.jpg"
              alt="An Apollo Guidance Computer memory test board woven with ferrite cores"
              width={1920}
              height={2019}
              sizes="(max-width: 700px) 100vw, 32vw"
            />
            <Image
              data-reveal
              src="/images/core-memory.jpg"
              alt="Copper wires running through the loops of a Wagner memory board"
              width={1920}
              height={1280}
              sizes="(max-width: 700px) 45vw, 20vw"
            />
          </div>
          <ol className="journey">
            <li data-reveal>
              <h3>Assemble.</h3>
              <p>
                Register 1–5 members with names and register numbers. The first
                member is the team leader.
              </p>
            </li>
            <li data-reveal>
              <h3>Keep the key.</h3>
              <p>
                Save your eight-character team key. It’s your pass to topic
                selection. Keep it within your team.
              </p>
            </li>
            <li data-reveal>
              <h3>Make your move.</h3>
              <p>
                When the portal opens, choose an available topic. You can switch
                while selection stays open.
              </p>
            </li>
          </ol>
        </div>
      </section>
      <section className="faq-section section-pad">
        <h2 data-reveal>Before you begin.</h2>
        <div className="faq-list">
          <details data-reveal>
            <summary>Can I register on my own?</summary>
            <p>
              Yes. Teams can have one to five members. Member 1 is the team
              leader.
            </p>
          </details>
          <details data-reveal>
            <summary>Can two teams choose the same topic?</summary>
            <p>
              When the organizer sets a topic’s capacity to two, yes. The topic
              guide shows occupied slots against capacity, such as 1/2.
            </p>
          </details>
          <details data-reveal>
            <summary>What does content breadth mean?</summary>
            <p>
              It measures the amount of material, not marks or difficulty. A
              breadth of 3 can support two teams exploring different angles.
            </p>
          </details>
          <details data-reveal>
            <summary>Can we change our topic?</summary>
            <p>
              Yes, while the portal is open. Your old topic is released only
              after your new topic is successfully reserved.
            </p>
          </details>
          <details data-reveal>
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
