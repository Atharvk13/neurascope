"use client";

export default function ErrorPage() {
  return (
    <div className="empty">
      <h1>We couldn’t load this page</h1>
      <p style={{ margin: "1rem 0 1.5rem" }}>The news sources may be unreachable right now. Try again in a minute.</p>
      <button className="btn" onClick={() => location.reload()}>Try again</button>
    </div>
  );
}
