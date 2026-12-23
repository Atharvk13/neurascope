import type { Metadata } from "next";
import { DeleteAccount } from "@/components/Account";
import { AUTHOR } from "@/lib/author";
import { FIREBASE_CONFIG } from "@/lib/firebase-config";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What NeuraScope stores, where it is kept, and how to delete it.",
};

export default function Privacy() {
  return (
    <article>
      <header className="lesson-head"><h1>Privacy</h1><p className="lead dim">What NeuraScope stores and how to delete it.</p></header>
      <div className="prose">
        {FIREBASE_CONFIG && <h2>Without signing in</h2>}
        <p>Your lesson progress and saved stories stay in your browser. They are not sent to us. Clearing this site’s data in your browser removes them.</p>
        {FIREBASE_CONFIG && <>
        <h2>If you sign in with Google</h2>
        <p>Google shares your name, email address and profile picture link. We store these with your account, plus the lessons you complete and the day you completed each one. They are used only to sign you in and sync your progress. Saved stories still stay in your browser.</p>
        <p>This data is kept in Firebase, a Google service. It is not sold or used for advertising.</p>
        </>}
        <h2>Other services</h2>
        <p>The site is hosted by Vercel, which processes technical data such as IP addresses to deliver it. Lesson pages load a video thumbnail from YouTube, and the player itself loads only when you press play. News links open the publishers’ own sites.</p>
        {FIREBASE_CONFIG && <>
        <h2>Delete your account</h2>
        <DeleteAccount />
        </>}
        <h2>Questions</h2>
        <p>Contact {AUTHOR.name} on <a className="link" href={AUTHOR.links[1][1]} target="_blank" rel="noreferrer">LinkedIn</a>.</p>
      </div>
    </article>
  );
}
