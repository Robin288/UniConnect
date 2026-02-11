import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "./firebaseclient";

/* ---------------------------
   Firestore Connections
---------------------------

connections (collection)
  doc:
    fromEmail: string
    toEmail: string
    status: "pending" | "connected"
    createdAt: timestamp

Rules:
- When A sends request to B:
    create doc {fromEmail:A, toEmail:B, status:"pending"}

- When B accepts:
    update doc status -> "connected"

- When rejected/cancel:
    delete doc

- Connected means:
    either (A->B connected) OR (B->A connected)
*/

function cleanEmail(email) {
  return (email || "").trim().toLowerCase();
}

function docRef(id) {
  return doc(db, "connections", id);
}

async function findConnectionDoc(email1, email2) {
  if (!email1 || !email2) return null;

  const A = cleanEmail(email1);
  const B = cleanEmail(email2);

  // Check A -> B
  const q1 = query(
    collection(db, "connections"),
    where("fromEmail", "==", A),
    where("toEmail", "==", B)
  );

  const snap1 = await getDocs(q1);
  if (!snap1.empty) {
    const d = snap1.docs[0];
    return { id: d.id, ...d.data() };
  }

  // Check B -> A
  const q2 = query(
    collection(db, "connections"),
    where("fromEmail", "==", B),
    where("toEmail", "==", A)
  );

  const snap2 = await getDocs(q2);
  if (!snap2.empty) {
    const d = snap2.docs[0];
    return { id: d.id, ...d.data() };
  }

  return null;
}

/* ---------------------------
   Public API (ASYNC)
--------------------------- */

export async function getConnectionState(viewerEmail, otherEmail) {
  const viewer = cleanEmail(viewerEmail);
  const other = cleanEmail(otherEmail);

  if (!viewer || !other) return "none";
  if (viewer === other) return "none";

  const found = await findConnectionDoc(viewer, other);
  if (!found) return "none";

  if (found.status === "connected") return "connected";

  // If viewer is sender => requested
  if (found.fromEmail === viewer && found.status === "pending") return "requested";

  // If viewer is receiver => incoming
  if (found.toEmail === viewer && found.status === "pending") return "incoming";

  return "none";
}

export async function sendRequest(fromEmail, toEmail) {
  const from = cleanEmail(fromEmail);
  const to = cleanEmail(toEmail);

  if (!from || !to) return;
  if (from === to) return;

  // Prevent duplicates
  const existing = await findConnectionDoc(from, to);
  if (existing) return;

  await addDoc(collection(db, "connections"), {
    fromEmail: from,
    toEmail: to,
    status: "pending",
    createdAt: serverTimestamp(),
  });
}

export async function cancelRequest(fromEmail, toEmail) {
  const from = cleanEmail(fromEmail);
  const to = cleanEmail(toEmail);

  if (!from || !to) return;

  const found = await findConnectionDoc(from, to);
  if (!found) return;

  // Only sender can cancel pending
  if (found.status !== "pending") return;
  if (found.fromEmail !== from) return;

  await deleteDoc(docRef(found.id));
}

export async function acceptRequest(toEmail, fromEmail) {
  const to = cleanEmail(toEmail);
  const from = cleanEmail(fromEmail);

  if (!to || !from) return;

  const found = await findConnectionDoc(from, to);
  if (!found) return;

  // Only receiver can accept pending
  if (found.status !== "pending") return;
  if (found.toEmail !== to) return;

  await updateDoc(docRef(found.id), {
    status: "connected",
  });
}

export async function rejectRequest(toEmail, fromEmail) {
  const to = cleanEmail(toEmail);
  const from = cleanEmail(fromEmail);

  if (!to || !from) return;

  const found = await findConnectionDoc(from, to);
  if (!found) return;

  // Only receiver can reject pending
  if (found.status !== "pending") return;
  if (found.toEmail !== to) return;

  await deleteDoc(docRef(found.id));
}

export async function getConnections(email) {
  const e = cleanEmail(email);
  if (!e) return [];

  // Connections where email is fromEmail and connected
  const q1 = query(
    collection(db, "connections"),
    where("fromEmail", "==", e),
    where("status", "==", "connected")
  );

  // Connections where email is toEmail and connected
  const q2 = query(
    collection(db, "connections"),
    where("toEmail", "==", e),
    where("status", "==", "connected")
  );

  const [snap1, snap2] = await Promise.all([getDocs(q1), getDocs(q2)]);

  const list1 = snap1.docs.map((d) => cleanEmail(d.data().toEmail));
  const list2 = snap2.docs.map((d) => cleanEmail(d.data().fromEmail));

  return [...new Set([...list1, ...list2])].filter(Boolean);
}

export async function getIncomingRequests(email) {
  const e = cleanEmail(email);
  if (!e) return [];

  const q = query(
    collection(db, "connections"),
    where("toEmail", "==", e),
    where("status", "==", "pending")
  );

  const snap = await getDocs(q);
  return snap.docs.map((d) => cleanEmail(d.data().fromEmail)).filter(Boolean);
}

export async function getOutgoingRequests(email) {
  const e = cleanEmail(email);
  if (!e) return [];

  const q = query(
    collection(db, "connections"),
    where("fromEmail", "==", e),
    where("status", "==", "pending")
  );

  const snap = await getDocs(q);
  return snap.docs.map((d) => cleanEmail(d.data().toEmail)).filter(Boolean);
}
