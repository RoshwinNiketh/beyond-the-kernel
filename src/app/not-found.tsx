import Link from "next/link";
export default function NotFound() {
  return (
    <main id="main" className="inner-main">
      <div className="page-intro">
        <h1>Page not found</h1>
        <p>This address doesn’t point to an event page.</p>
        <Link className="button" href="/">
          Return home
        </Link>
      </div>
    </main>
  );
}
