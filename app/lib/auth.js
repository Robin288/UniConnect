/* -----------------------------------
   Firebase Auth + Firestore (UniConnect)
----------------------------------- */

import { auth, db } from "./firebaseclient";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";

/* -----------------------------
   HELPERS
----------------------------- */

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

// Wait for Firebase to finish restoring auth session (fixes refresh bug)
function waitForAuthReady() {
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, (user) => {
      unsub();
      resolve(user || null);
    });
  });
}

/* -----------------------------
   SIGNUP
----------------------------- */
export async function signupAccount(user) {
  try {
    const email = normalizeEmail(user.email);
    const password = user.password;

    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const uid = cred.user.uid;

    const profile = {
      uid,
      fullName: user.fullName || "",
      email,
      university: user.university || "",
      major: user.major || "",
      skills: user.skills || [],
      createdAt: serverTimestamp(),
    };

    await setDoc(doc(db, "users", uid), profile);

    return { ok: true, user: { ...profile, createdAt: Date.now() } };
  } catch (err) {
    console.error("Signup error:", err);

    if (err.code === "auth/email-already-in-use") {
      return { ok: false, error: "Account already exists. Please login." };
    }
    if (err.code === "auth/weak-password") {
      return { ok: false, error: "Password must be at least 6 characters." };
    }
    if (err.code === "auth/invalid-email") {
      return { ok: false, error: "Invalid email address." };
    }

    return { ok: false, error: "Signup failed. Please try again." };
  }
}

/* -----------------------------
   LOGIN
----------------------------- */
export async function loginAccount(email, password) {
  try {
    const e = normalizeEmail(email);

    const cred = await signInWithEmailAndPassword(auth, e, password);
    const uid = cred.user.uid;

    const snap = await getDoc(doc(db, "users", uid));

    if (!snap.exists()) {
      return {
        ok: false,
        error: "Profile not found in database. Please sign up again.",
      };
    }

    return { ok: true, user: snap.data() };
  } catch (err) {
    console.error("Login error:", err);

    if (err.code === "auth/user-not-found") {
      return { ok: false, error: "No account found. Please sign up first." };
    }
    if (err.code === "auth/wrong-password") {
      return { ok: false, error: "Incorrect password." };
    }
    if (err.code === "auth/invalid-credential") {
      return { ok: false, error: "Invalid email or password." };
    }

    return { ok: false, error: "Login failed. Please try again." };
  }
}

/* -----------------------------
   LOGOUT
----------------------------- */
export async function logoutUser() {
  await signOut(auth);
}

/* -----------------------------
   REALTIME AUTH LISTENER
----------------------------- */
export function listenToAuth(callback) {
  return onAuthStateChanged(auth, async (firebaseUser) => {
    if (!firebaseUser) {
      callback(null);
      return;
    }

    const uid = firebaseUser.uid;

    const snap = await getDoc(doc(db, "users", uid));
    if (!snap.exists()) {
      callback(null);
      return;
    }

    callback(snap.data());
  });
}

/* -----------------------------
   GET USER ONCE (FIXED)
----------------------------- */
export async function getUser() {
  const firebaseUser = auth.currentUser || (await waitForAuthReady());
  if (!firebaseUser) return null;

  const snap = await getDoc(doc(db, "users", firebaseUser.uid));
  if (!snap.exists()) return null;

  return snap.data();
}

/* -----------------------------
   UPDATE USER PROFILE
----------------------------- */
export async function updateUser(updatedFields) {
  const firebaseUser = auth.currentUser || (await waitForAuthReady());
  if (!firebaseUser) return null;

  const ref = doc(db, "users", firebaseUser.uid);

  const safeFields = { ...updatedFields };
  delete safeFields.email;
  delete safeFields.uid;

  await updateDoc(ref, safeFields);

  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

/* -----------------------------
   GET ALL STUDENTS
----------------------------- */
export async function getAllStudents() {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => d.data());
}
