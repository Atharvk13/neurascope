"use client";
import type { Auth, User } from "firebase/auth";
import type { Firestore } from "firebase/firestore/lite";
import { useEffect, useSyncExternalStore } from "react";
import { FIREBASE_CONFIG, USE_EMULATOR } from "./firebase-config";
import { getOwner, getProgress, onStoreChange, setOwner, setProgress, type Progress } from "./store";

type Account = {
  status: "off" | "loading" | "out" | "in"; // off: sign-in is unavailable
  email?: string;
  sync: "saving" | "saved" | "failed";
};

const INITIAL: Account = { status: FIREBASE_CONFIG ? "loading" : "off", sync: "saving" };
let state = INITIAL;
const listeners = new Set<() => void>();
const set = (patch: Partial<Account>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

type Sdk = { auth: Auth; db: Firestore; a: typeof import("firebase/auth"); f: typeof import("firebase/firestore/lite") };
let sdk: Sdk | null = null;
let starting = false;
let closing = false; // signing out or deleting: no more syncing

async function start() {
  if (!FIREBASE_CONFIG || starting) return;
  starting = true;
  try {
    const [app, a, f] = await Promise.all([import("firebase/app"), import("firebase/auth"), import("firebase/firestore/lite")]);
    const instance = app.initializeApp(FIREBASE_CONFIG);
    const auth = a.getAuth(instance);
    const db = f.getFirestore(instance);
    if (USE_EMULATOR) {
      a.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
      f.connectFirestoreEmulator(db, "127.0.0.1", 8571);
    }
    sdk = { auth, db, a, f };
    a.onAuthStateChanged(auth, (user) => {
      set(user ? { status: "in", email: user.email ?? undefined, sync: "saving" } : { status: "out", email: undefined });
      if (user) void sync();
    });
    const resync = () => { if (!document.hidden) void sync(); };
    onStoreChange(() => { if (Object.keys(getProgress()).some((k) => !(k in uploaded))) void sync(); });
    addEventListener("online", resync);
    document.addEventListener("visibilitychange", resync);
  } catch (err) {
    console.warn("[account] sign-in could not load", err);
    starting = false; // the browser copy still works; retried on the next page
    set({ status: "off" });
  }
}

let uploaded: Progress = {}; // what the account is known to contain
let running: Promise<boolean> | null = null;
let again = false;

/** Merge this browser's progress with the account's. Nothing is ever lost: the result is the union. */
function sync(): Promise<boolean> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    let ok = true;
    do {
      again = false;
      ok = await syncOnce();
    } while (again && ok);
    running = null;
    return ok;
  })();
  return running;
}

async function syncOnce(): Promise<boolean> {
  const user = sdk?.auth.currentUser;
  if (!sdk || !user || closing) return true;
  const { f, db } = sdk;
  set({ sync: "saving" });
  try {
    const ref = f.doc(db, "progress", user.uid);
    const remote = ((await f.getDoc(ref)).data()?.done ?? {}) as Progress;
    if (sdk.auth.currentUser?.uid !== user.uid || closing) return true;

    // Progress left here by a different account must not leak into this one.
    const local = ["", user.uid].includes(getOwner()) ? getProgress() : {};
    const merged: Progress = { ...local };
    for (const [slug, day] of Object.entries(remote)) {
      if (typeof day === "number") merged[slug] = Math.min(day, local[slug] ?? day);
    }
    const missing = Object.entries(merged).filter(([slug, day]) => remote[slug] !== day);
    uploaded = merged;
    setOwner(user.uid);
    setProgress(merged);
    if (missing.length) await f.setDoc(ref, { done: Object.fromEntries(missing) }, { merge: true });
    set({ sync: "saved" });
    return true;
  } catch (err) {
    console.warn("[account] sync failed", err);
    uploaded = {};
    set({ sync: "failed" });
    return false;
  }
}

export const retrySync = () => void sync();

const code = (err: unknown) => (err as { code?: string })?.code ?? "";
const dismissed = (err: unknown) => ["auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/user-cancelled"].includes(code(err));

/** Each action resolves to a message to show, or null when there is nothing to say. */
export async function signIn(): Promise<string | null> {
  if (!sdk) return "Google sign-in is still loading. Try again in a moment.";
  try {
    const provider = new sdk.a.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await sdk.a.signInWithPopup(sdk.auth, provider);
    return null;
  } catch (err) {
    if (dismissed(err)) return null;
    console.warn("[account] sign-in failed", err);
    return code(err) === "auth/popup-blocked"
      ? "Your browser blocked the Google window. Allow pop-ups for this site and try again."
      : "Google sign-in didn’t work. Check your connection and try again.";
  }
}

function forget() {
  uploaded = {};
  setProgress({});
  setOwner("");
}

export async function signOut(): Promise<string | null> {
  if (!sdk) return null;
  if (!(await sync())) return "Your latest progress isn’t saved to your account yet. Reconnect, then sign out.";
  closing = true;
  try {
    await sdk.a.signOut(sdk.auth);
    forget(); // so the next person on a shared device starts fresh
    return null;
  } catch {
    return "Sign-out didn’t work. Try again.";
  } finally {
    closing = false;
  }
}

export async function deleteAccount(): Promise<string | null> {
  const user: User | null | undefined = sdk?.auth.currentUser;
  if (!sdk || !user) return null;
  try {
    // Google must confirm it is really them before anything is deleted.
    await sdk.a.reauthenticateWithPopup(user, new sdk.a.GoogleAuthProvider());
    closing = true;
    await running;
    await sdk.f.deleteDoc(sdk.f.doc(sdk.db, "progress", user.uid));
    await sdk.a.deleteUser(user);
    forget();
    return null;
  } catch (err) {
    if (dismissed(err)) return null;
    return code(err) === "auth/user-mismatch"
      ? "That was a different Google account. Choose the one you signed in with."
      : "Your account couldn’t be deleted. Try again.";
  } finally {
    closing = false;
  }
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
};

export function useAccount(): Account {
  useEffect(() => { void start(); }, []);
  return useSyncExternalStore(subscribe, () => state, () => INITIAL);
}
