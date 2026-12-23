"use client";
import Link from "next/link";
import { useState } from "react";
import { deleteAccount, retrySync, signIn, signOut, useAccount } from "@/lib/account";
import { useStored } from "@/lib/store";

function useAction() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const run = async (fn: () => Promise<string | null>) => {
    setBusy(true);
    setMessage(null);
    setMessage(await fn());
    setBusy(false);
  };
  return { busy, message, run };
}

/** Asked once on the Learn page, until the visitor picks either option. */
export function AccountPrompt() {
  const { status } = useAccount();
  const [choice, setChoice] = useStored("neurascope.choice", "");
  const { busy, message, run } = useAction();
  if (status !== "out" || choice) return null;

  return (
    <section className="ask" aria-labelledby="ask">
      <div>
        <h2 id="ask">Keep your progress on every device?</h2>
        <p className="dim">
          Sign in with Google and your lessons and streak follow you. Or skip it, and they stay in this browser.{" "}
          <Link className="link" href="/privacy">What we store</Link>
        </p>
        {message && <p className="alert" role="alert">{message}</p>}
      </div>
      <div className="row">
        <button className="google" disabled={busy} onClick={() => run(signIn)}><GoogleLogo />Continue with Google</button>
        <button className="btn quiet" onClick={() => setChoice(() => "browser")}>Use this browser only</button>
      </div>
    </section>
  );
}

export function AccountStatus() {
  const { status, email, sync } = useAccount();
  const [choice] = useStored("neurascope.choice", "");
  const { busy, message, run } = useAction();
  if (status === "off" || status === "loading" || (status === "out" && !choice && !message)) return null;

  return (
    <div className="account">
      {status === "in" ? (
        <>
          <p role="status">
            {sync === "failed" ? "Not synced yet. Your progress is safe in this browser."
              : sync === "saving" ? "Syncing…" : `Synced to ${email ?? "your Google account"}`}
          </p>
          {sync === "failed" && <button className="textbtn" onClick={retrySync}>Try again</button>}
          <button className="textbtn" disabled={busy} onClick={() => run(signOut)}>Sign out</button>
        </>
      ) : (
        <>
          <p>Progress is saved in this browser only.</p>
          <button className="textbtn" disabled={busy} onClick={() => run(signIn)}>Sync with Google</button>
        </>
      )}
      {message && <p className="alert" role="alert">{message}</p>}
    </div>
  );
}

export function DeleteAccount() {
  const { status, email } = useAccount();
  const [asking, setAsking] = useState(false);
  const { busy, message, run } = useAction();
  if (status !== "in") return <p>To delete your account, sign in on the <Link className="link" href="/learn">Learn AI</Link> page, then come back here.</p>;
  return (
    <>
      <p>You’re signed in as {email}.</p>
      {asking ? (
        <>
          <p>This permanently deletes your account and all lesson progress. Google will ask you to confirm it’s you.</p>
          <div className="row">
            <button className="btn" disabled={busy} onClick={() => run(deleteAccount)}>Delete permanently</button>
            <button className="btn quiet" disabled={busy} onClick={() => setAsking(false)}>Keep my account</button>
          </div>
        </>
      ) : <div><button className="btn quiet" onClick={() => setAsking(true)}>Delete my account</button></div>}
      {message && <p className="alert" role="alert">{message}</p>}
    </>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
