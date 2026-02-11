import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  where,
  updateDoc,
  doc,
  deleteDoc,
} from "firebase/firestore";

import { db } from "./firebaseclient";

/* ------------------------------------
   Firestore Messaging (UniConnect)
---------------------------------------

messages (collection)
  doc:
    from: string
    to: string
    text: string
    createdAt: timestamp
    isRead: boolean

------------------------------------- */

function formatTime(date) {
  try {
    return date.toLocaleString();
  } catch {
    return "";
  }
}

/* ---------------------------
   GET ALL MESSAGES
--------------------------- */
export async function getAllMessages() {
  const q = query(collection(db, "messages"), orderBy("createdAt", "asc"));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data();

    const createdAt =
      data.createdAt?.toDate?.() instanceof Date
        ? data.createdAt.toDate()
        : new Date();

    return {
      id: d.id,
      from: data.from || "",
      to: data.to || "",
      text: data.text || "",
      isRead: !!data.isRead,
      createdAt: createdAt.getTime(),
      time: formatTime(createdAt),
    };
  });
}

/* ---------------------------
   SEND MESSAGE
--------------------------- */
export async function sendMessage(from, to, text) {
  if (!from || !to) return null;

  const cleanText = (text || "").trim();
  if (!cleanText) return null;

  const ref = await addDoc(collection(db, "messages"), {
    from: from.trim().toLowerCase(),
    to: to.trim().toLowerCase(),
    text: cleanText,
    isRead: false,
    createdAt: serverTimestamp(),
  });

  return {
    id: ref.id,
    from,
    to,
    text: cleanText,
    isRead: false,
    createdAt: Date.now(),
    time: new Date().toLocaleString(),
  };
}

/* ---------------------------
   GET CONVERSATION
   (messages between a and b)
--------------------------- */
export async function getConversation(a, b) {
  if (!a || !b) return [];

  const A = a.trim().toLowerCase();
  const B = b.trim().toLowerCase();

  // Firestore cannot do OR queries easily without extra setup.
  // So we fetch all messages involving A, then filter.

  const q = query(
    collection(db, "messages"),
    where("from", "==", A),
    orderBy("createdAt", "asc")
  );

  const q2 = query(
    collection(db, "messages"),
    where("to", "==", A),
    orderBy("createdAt", "asc")
  );

  const [snap1, snap2] = await Promise.all([getDocs(q), getDocs(q2)]);

  const allDocs = [...snap1.docs, ...snap2.docs];

  // Remove duplicates (rare but possible)
  const unique = new Map();
  allDocs.forEach((d) => unique.set(d.id, d));

  const messages = Array.from(unique.values())
    .map((d) => {
      const data = d.data();

      const createdAt =
        data.createdAt?.toDate?.() instanceof Date
          ? data.createdAt.toDate()
          : new Date();

      return {
        id: d.id,
        from: data.from || "",
        to: data.to || "",
        text: data.text || "",
        isRead: !!data.isRead,
        createdAt: createdAt.getTime(),
        time: formatTime(createdAt),
      };
    })
    .filter(
      (m) =>
        (m.from === A && m.to === B) || (m.from === B && m.to === A)
    )
    .sort((x, y) => x.createdAt - y.createdAt);

  return messages;
}

/* ---------------------------
   MARK CONVERSATION READ
--------------------------- */
export async function markConversationRead(viewerEmail, otherEmail) {
  if (!viewerEmail || !otherEmail) return;

  const viewer = viewerEmail.trim().toLowerCase();
  const other = otherEmail.trim().toLowerCase();

  // Get all messages sent TO viewer FROM other that are unread
  const q = query(
    collection(db, "messages"),
    where("to", "==", viewer),
    where("from", "==", other)
  );

  const snap = await getDocs(q);

  const updates = snap.docs
    .filter((d) => d.data()?.isRead === false)
    .map((d) => updateDoc(doc(db, "messages", d.id), { isRead: true }));

  await Promise.all(updates);
}

/* ---------------------------
   GET CHAT PARTNERS
--------------------------- */
export async function getChatPartners(email) {
  if (!email) return [];

  const e = email.trim().toLowerCase();

  // Fetch messages where user is sender
  const q1 = query(collection(db, "messages"), where("from", "==", e));
  // Fetch messages where user is receiver
  const q2 = query(collection(db, "messages"), where("to", "==", e));

  const [snap1, snap2] = await Promise.all([getDocs(q1), getDocs(q2)]);

  const partners = new Set();

  snap1.docs.forEach((d) => {
    const data = d.data();
    if (data?.to) partners.add(data.to);
  });

  snap2.docs.forEach((d) => {
    const data = d.data();
    if (data?.from) partners.add(data.from);
  });

  return Array.from(partners);
}

/* ---------------------------
   CLEAR CONVERSATION
--------------------------- */
export async function clearConversation(a, b) {
  if (!a || !b) return;

  const A = a.trim().toLowerCase();
  const B = b.trim().toLowerCase();

  // Same issue: Firestore doesn't do OR well.
  // So fetch messages involving A, then delete those matching (A<->B)

  const q1 = query(collection(db, "messages"), where("from", "==", A));
  const q2 = query(collection(db, "messages"), where("to", "==", A));

  const [snap1, snap2] = await Promise.all([getDocs(q1), getDocs(q2)]);

  const allDocs = [...snap1.docs, ...snap2.docs];

  const deletes = allDocs
    .map((d) => {
      const data = d.data();
      const from = data.from;
      const to = data.to;

      if (
        (from === A && to === B) ||
        (from === B && to === A)
      ) {
        return deleteDoc(doc(db, "messages", d.id));
      }

      return null;
    })
    .filter(Boolean);

  await Promise.all(deletes);
}

/* ---------------------------
   GET UNREAD MESSAGE COUNT
--------------------------- */
export async function getUnreadMessageCount(email) {
  if (!email) return 0;

  const e = email.trim().toLowerCase();

  const q = query(
    collection(db, "messages"),
    where("to", "==", e),
    where("isRead", "==", false)
  );

  const snap = await getDocs(q);
  return snap.size;
}
