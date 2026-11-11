"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowIcon, KernelMark } from "./icons";

export function Header() {
  const path = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuOpen = menuPath === path;
  return (
    <header className="site-header">
      <Link
        prefetch={false}
        href="/"
        className="wordmark"
        aria-label="Beyond the Kernel home"
      >
        <KernelMark />
        <span>Beyond the Kernel</span>
      </Link>
      <button
        ref={menuButton}
        type="button"
        className="menu-toggle"
        aria-expanded={menuOpen}
        aria-controls="main-navigation"
        onClick={() => setMenuPath(menuOpen ? null : path)}
      >
        {menuOpen ? "Close menu" : "Menu"}
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <path
            d={menuOpen ? "m6 6 12 12M6 18 18 6" : "M4 7h16M4 12h16M4 17h16"}
          />
        </svg>
      </button>
      <nav
        id="main-navigation"
        aria-label="Main navigation"
        data-open={menuOpen}
        onClick={(event) => {
          if ((event.target as Element).closest("a")) setMenuPath(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setMenuPath(null);
            menuButton.current?.focus();
          }
        }}
      >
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
          Topic guide
        </Link>
        <Link
          prefetch={false}
          href="/register-topic"
          aria-current={path === "/register-topic" ? "page" : undefined}
        >
          Choose topic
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
          <Link prefetch={false} href="/" className="wordmark">
            <KernelMark />
            <span>Beyond the Kernel</span>
          </Link>
          <p>
            An Operating Systems class activity.
            <br />
            Memory, storage, protection and security.
          </p>
        </div>
        <div className="footer-links">
          <Link prefetch={false} href="/case-studies">
            Individual case studies <ArrowIcon />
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
          <span>Memory. Storage. Security.</span>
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
    </footer>
  );
}
