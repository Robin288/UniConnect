import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebaseclient";

function formatTime(date) {
  try {
    return date.toLocaleString();
  } catch {
    return "";
  }
}

/* ---------------------------
   GET NOTIFICATIONS
--------------------------- */
export async function getNotifications(email) {
  if (!email) return [];

  const q = query(
    collection(db, "notifications"),
    where("to", "==", email),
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
      to: data.to || "",
      type: data.type || "connection",
      title: data.title || "",
      body: data.body || "",
      link: data.link || "",
      isRead: !!data.isRead,
      createdAt: createdAt.getTime(),
      time: formatTime(createdAt),
    };
  });
}

/* ---------------------------
   ADD NOTIFICATION
--------------------------- */
export async function addNotification(notification) {
  if (!notification?.to) return;

  const docRef = await addDoc(collection(db, "notifications"), {
    to: notification.to,
    type: notification.type || "connection",
    title: notification.title || "",
    body: notification.body || "",
    link: notification.link || "",
    isRead: false,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

/* ---------------------------
   MARK ONE READ
--------------------------- */
export async function markNotificationRead(id) {
  if (!id) return;

  await updateDoc(doc(db, "notifications", id), {
    isRead: true,
  });
}

/* ---------------------------
   MARK ALL READ
--------------------------- */
export async function markAllRead(email) {
  if (!email) return;

  const q = query(
    collection(db, "notifications"),
    where("to", "==", email),
    where("isRead", "==", false)
  );

  const snap = await getDocs(q);

  const promises = snap.docs.map((d) =>
    updateDoc(doc(db, "notifications", d.id), { isRead: true })
  );

  await Promise.all(promises);
}

/* ---------------------------
   DELETE NOTIFICATION
--------------------------- */
export async function deleteNotification(id) {
  if (!id) return;

  await deleteDoc(doc(db, "notifications", id));
}

/* ---------------------------
   GET UNREAD COUNT
--------------------------- */
export async function getUnreadCount(email) {
  if (!email) return 0;

  const q = query(
    collection(db, "notifications"),
    where("to", "==", email),
    where("isRead", "==", false)
  );

  const snap = await getDocs(q);
  return snap.size;
}
