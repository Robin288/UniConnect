import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

/* -----------------------------
   Firebase Config (Client)
   ----------------------------- */

const firebaseConfig = {
  apiKey: "AIzaSyDM4F8uWX65tayHxMxrPJtnTznTnV6O4oE",
  authDomain: "uniconnect-cf070.firebaseapp.com",
  projectId: "uniconnect-cf070",
  storageBucket: "uniconnect-cf070.firebasestorage.app",
  messagingSenderId: "302022816439",
  appId: "1:302022816439:web:4db03aa6e1c00019bad332",
  measurementId: "G-1PRXBSDPLN",
};

// Prevent "Firebase App already initialized" error in Next.js
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
