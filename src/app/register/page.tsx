import type { Metadata } from "next";
import Image from "next/image";
import { getCatalog } from "@/lib/database";
import { RegisterForm } from "@/components/register-form";
export const metadata: Metadata = { title: "Register Team" };
export const dynamic = "force-dynamic";
export default async function Register() {
  const catalog = await getCatalog();
  return (
    <main id="main" className="inner-main">
      <div className="page-intro">
        <h1>Assemble your team</h1>
        <p>
          One curious mind or five. Register your people, save your key, and get
          ready to claim your topic.
        </p>
      </div>
      <div className="form-layout">
        <aside className="registration-aside">
          <div className="aside-slip">
            <h2>
              A place for
              <br />
              every member
            </h2>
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
            alt="Copper wiring threaded through a historic computer memory board"
            width={1920}
            height={1280}
            sizes="(max-width: 700px) 100vw, 30vw"
          />
        </aside>
        <div>
          <RegisterForm source={catalog.source} />
        </div>
      </div>
    </main>
  );
}
