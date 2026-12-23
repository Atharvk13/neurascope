export type FirebaseConfig = { apiKey: string; authDomain: string; projectId: string; appId?: string };

/**
 * Paste the web app config from the Firebase console here. These values are
 * public by design: access is controlled by firestore.rules, not by the key.
 * While this is null, sign-in is hidden and progress stays in the browser.
 */
const LIVE: FirebaseConfig | null = null;

export const USE_EMULATOR = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR === "1";
export const FIREBASE_CONFIG: FirebaseConfig | null = USE_EMULATOR
  ? { apiKey: "demo", authDomain: "localhost", projectId: "demo-neurascope" }
  : LIVE;
