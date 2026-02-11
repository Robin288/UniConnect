import { initializeApp, getApps } from "firebase/app";

const firebaseConfig = {
  apiKey: "AIzaSyDM4F8uWX65tayHxMxrPJtnTznTnV6O4oE",
  authDomain: "uniconnect-cf070.firebaseapp.com",
  projectId: "uniconnect-cf070",
  storageBucket: "uniconnect-cf070.firebasestorage.app",
  messagingSenderId: "302022816439",
  appId: "1:302022816439:web:4db03aa6e1c00019bad332",
  measurementId: "G-1PRXBSDPLN",
};

// Prevent re-initializing in Next.js hot reload
export const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
