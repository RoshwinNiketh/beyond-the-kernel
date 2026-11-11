import type { Metadata } from "next";
import Image from "next/image";
import { configured, localMode } from "@/lib/database";
import { RegisterForm } from "@/components/register-form";
import { PageTrail } from "@/components/page-trail";
export const metadata: Metadata = { title: "Register Team" };
export const dynamic = "force-dynamic";
export default async function Register() {
  // Typing team details must not depend on fetching unrelated topics/settings.
  const source = localMode()
    ? "local"
    : configured()
      ? "supabase"
      : "unavailable";
  return (
    <main id="main" className="inner-main">
      <PageTrail current="Register team" />
      <div className="page-intro">
        <h1>Assemble your team</h1>
        <p>
          One curious mind or five. Register your people, save your key, and get
          ready to claim your topic.
        </p>
      </div>
      <div className="form-layout">
        <div>
          <RegisterForm source={source} />
        </div>
        <aside className="registration-aside">
          <div className="aside-slip">
            <h2>A place for every member</h2>
            <p>
              1–5 members per team.
              <br />
              Member 1 leads the team.
              <br />
              One register number, one team.
            </p>
            <p>
              After registration, you’ll receive an eight-character team key.
              Keep it safe. You’ll need it to choose your topic.
            </p>
          </div>
          <Image
            src="/images/core-memory.jpg"
            loading="eager"
            alt="Copper wiring threaded through a historic computer memory board"
            width={1920}
            height={1280}
            sizes="(max-width: 540px) 100vw, (max-width: 800px) 45vw, 35vw"
          />
        </aside>
      </div>
    </main>
  );
}
