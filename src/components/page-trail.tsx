import Link from "next/link";

export function PageTrail({ current }: { current: string }) {
  return (
    <nav className="page-trail" aria-label="Breadcrumb">
      <Link prefetch={false} href="/">
        Home
      </Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{current}</span>
    </nav>
  );
}
