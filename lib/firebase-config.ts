export type FirebaseConfig = { apiKey: string; authDomain: string; projectId: string; appId?: string };

/**
 * The web app config from the Firebase console. These values are
 * public by design: access is controlled by firestore.rules, not by the key.
 * If this is null, sign-in is hidden and progress stays in the browser.
 */
const LIVE: FirebaseConfig | null = {
  apiKey: "AIzaSyAIW2UlQKUx4fsF_19hqNYKL85YzicPT3g",
  authDomain: "neurascope-ef479.firebaseapp.com",
  projectId: "neurascope-ef479",
  appId: "1:835715968100:web:2da355af87c4be3779c371",
};

export const USE_EMULATOR = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR === "1";
export const FIREBASE_CONFIG: FirebaseConfig | null = USE_EMULATOR
  ? { apiKey: "demo", authDomain: "localhost", projectId: "demo-neurascope" }
  : LIVE;
