"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const path = usePathname();
  return (
    <header className="site-header">
      <Link
        prefetch={false}
        href="/"
        className="wordmark"
        aria-label="Beyond the Kernel home"
      >
        <span className="brand-mark" aria-hidden="true">
          bk
        </span>
        <span>
          Beyond
          <br />
          the Kernel
        </span>
      </Link>
      <nav aria-label="Main navigation">
        <Link
          prefetch={false}
          href="/"
          aria-current={path === "/" ? "page" : undefined}
        >
          Home
        </Link>
        <Link
          prefetch={false}
          href="/case-studies"
          aria-current={path === "/case-studies" ? "page" : undefined}
        >
          Case studies
        </Link>
        <Link
          prefetch={false}
          href="/topics"
          aria-current={path === "/topics" ? "page" : undefined}
        >
          All topics
        </Link>
        <Link
          prefetch={false}
          href="/register-topic"
          aria-current={path === "/register-topic" ? "page" : undefined}
        >
          Register topic
        </Link>
        <Link
          prefetch={false}
          href="/register"
          className="nav-action"
          aria-current={path === "/register" ? "page" : undefined}
        >
          Register team
        </Link>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-card">
        <div>
          <p className="footer-title">
            Think below
            <br />
            the surface.
          </p>
          <p>
            An Operating Systems class activity.
            <br />
            Memory, storage, protection and security.
          </p>
        </div>
        <div className="footer-links">
          <Link prefetch={false} href="/case-studies">
            Register your individual case study
          </Link>
          <Link prefetch={false} href="/register">
            Register your team
          </Link>
          <Link prefetch={false} href="/topics">
            Explore all 12 topics
          </Link>
          <Link prefetch={false} href="/register-topic">
            Choose your topic
          </Link>
        </div>
        <div className="footer-bottom">
          <span>Beyond the Kernel</span>
          <span>Built for curious minds.</span>
        </div>
        <details className="credits">
          <summary>Photography & privacy</summary>
          <p>
            Computing-history photographs from Wikimedia Commons. These are
            archival objects, not photographs of this event. Images retain their
            respective licenses; display crops and treatments are shared under
            the same licenses.
          </p>
          <ul>
            <li>
              <a
                href="https://commons.wikimedia.org/wiki/File:16Kb_Rope_Core_Memory_Board_from_Wagner_WAC-40.jpg"
                target="_blank"
                rel="noreferrer"
              >
                Wagner rope core memory
              </a>
              , Richstraka, CC0.
            </li>
            <li>
              <a
                href="https://commons.wikimedia.org/wiki/File:Apollo_guidiance_computer_ferrit_core_memory.jpg"
                target="_blank"
                rel="noreferrer"
              >
                Apollo ferrite core memory
              </a>
              , Nova13, CC BY-SA 3.0.
            </li>
            <li>
              <a
                href="https://commons.wikimedia.org/wiki/File:DEC_Core_Memory_16K_x_18_H217C.png"
                target="_blank"
                rel="noreferrer"
              >
                DEC core memory H217C
              </a>
              , Selquim, CC BY-SA 4.0.
            </li>
            <li>
              <a
                href="https://commons.wikimedia.org/wiki/File:Museo_de_Inform%C3%A1tica_Hist%C3%B3rica_(MIH)_%E2%80%93_UNIZAR_%E2%80%93_Magnetic-core_memory_8k_x_12_bit_H-212_%E2%80%93_close_up.jpg"
                target="_blank"
                rel="noreferrer"
              >
                Magnetic-core memory close-up
              </a>
              , José Luis Briz Velasco, CC BY-SA 4.0.
            </li>
          </ul>
          <p>
            Names and register numbers are collected for the class activity and
            are visible to the organizer. Team activity pages show topic counts
            only. The individual case-study registry publicly displays each
            student’s name, register number, and chosen topic so classmates can
            avoid duplication. Your team key provides team access; share it only
            with your teammates. A necessary session cookie keeps your team
            signed in for up to seven days. Contact the organizer for
            corrections or removal of your registration.
          </p>
        </details>
      </div>
      <p className="footer-monument">Beyond the Kernel</p>
    </footer>
  );
}
