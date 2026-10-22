"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="inner-main">
      <div className="page-intro">
        <h1>A brief interruption</h1>
        <p>
          We couldn’t load this page. Your saved registration and topic
          selection are still in the database.
        </p>
        <button className="button" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
