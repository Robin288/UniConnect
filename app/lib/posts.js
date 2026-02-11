import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebaseclient";

/* ---------------------------
   Firestore Collection
---------------------------

posts (collection)
  doc:
    content: string
    authorEmail: string
    authorName: string
    likes: number
    createdAt: timestamp

--------------------------- */

function formatTime(date) {
  try {
    return date.toLocaleString();
  } catch {
    return "";
  }
}

/* ---------------------------
   CREATE POST
--------------------------- */
export async function createFeedPost({ content, authorEmail, authorName }) {
  if (!content?.trim()) return;

  await addDoc(collection(db, "posts"), {
    content: content.trim(),
    authorEmail,
    authorName,
    likes: 0,
    createdAt: serverTimestamp(),
  });
}

/* ---------------------------
   GET ALL POSTS (GLOBAL FEED)
--------------------------- */
export async function getFeedPosts() {
  const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data();

    const createdAt =
      data.createdAt?.toDate?.() instanceof Date
        ? data.createdAt.toDate()
        : new Date();

    return {
      id: d.id,
      content: data.content || "",
      authorEmail: data.authorEmail || "",
      authorName: data.authorName || "Student",
      likes: data.likes || 0,
      createdAt: createdAt.getTime(),
      time: formatTime(createdAt),
    };
  });
}

/* ---------------------------
   GET POSTS BY STUDENT
--------------------------- */
export async function getPostsByStudent(email) {
  if (!email) return [];

  const q = query(
    collection(db, "posts"),
    where("authorEmail", "==", email),
    orderBy("createdAt", "desc")
  );

  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data();

    const createdAt =
      data.createdAt?.toDate?.() instanceof Date
        ? data.createdAt.toDate()
        : new Date();

    return {
      id: d.id,
      content: data.content || "",
      authorEmail: data.authorEmail || "",
      authorName: data.authorName || "Student",
      likes: data.likes || 0,
      createdAt: createdAt.getTime(),
      time: formatTime(createdAt),
    };
  });
}

/* ---------------------------
   LIKE POST
--------------------------- */
export async function likeFeedPost(postId) {
  if (!postId) return;

  const ref = doc(db, "posts", postId);

  await updateDoc(ref, {
    likes: increment(1),
  });
}

/* ---------------------------
   DELETE POST
--------------------------- */
export async function deleteFeedPost(postId, viewerEmail) {
  if (!postId || !viewerEmail) return;

  // IMPORTANT:
  // We are NOT checking ownership in rules yet (open mode).
  // So for MVP we will trust UI only.

  await deleteDoc(doc(db, "posts", postId));
}
