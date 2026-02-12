"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { getUser } from "../lib/auth";
import {
  getNotifications,
  markAllRead,
  markNotificationRead,
  deleteNotification,
} from "../lib/notifications";

export default function NotificationsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);

  // ✅ Protect page (ASYNC)
  useEffect(() => {
    async function init() {
      const u = await getUser();

      if (!u) {
        router.replace("/login");
        return;
      }

      setUser(u);
      setLoading(false);
    }

    init();
  }, [router]);

  // ✅ Load notifications (ASYNC)
  async function refresh(email) {
    if (!email) return;

    const list = await getNotifications(email);

    // Firestore function should already return newest first.
    setItems(list);
  }

  // Load once user ready
  useEffect(() => {
    if (!user?.email) return;
    refresh(user.email);
  }, [user]);

  // Auto refresh
  useEffect(() => {
    if (!user?.email) return;

    const t = setInterval(() => {
      refresh(user.email);
    }, 2000);

    return () => clearInterval(t);
  }, [user]);

  async function handleOpen(n) {
    await markNotificationRead(n.id);
    await refresh(user.email);

    if (n.link) router.push(n.link);
  }

  async function handleDelete(id) {
    await deleteNotification(id);
    await refresh(user.email);
  }

  async function handleMarkAll() {
    if (!user?.email) return;

    await markAllRead(user.email);
    await refresh(user.email);
  }

  const unreadCount = useMemo(() => {
    return items.filter((x) => !x.isRead).length;
  }, [items]);

  if (loading) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
        <p className="text-white/70 text-sm">Loading notifications...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      {/* LEFT */}
      <div className="lg:col-span-4 space-y-5">
        <Card>
          <h1 className="text-xl font-bold">🔔 Notifications</h1>
          <p className="text-sm text-white/60 mt-2">
            Connection requests, new activity, and updates.
          </p>

          <div className="mt-4 flex items-center gap-2">
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] text-sm font-semibold"
            >
              Back
            </Link>

            <button
              onClick={handleMarkAll}
              className="px-4 py-2 rounded-2xl bg-[var(--accent)] text-black font-semibold text-sm hover:opacity-90"
            >
              Mark All Read
            </button>
          </div>

          <div className="mt-4 text-sm text-white/60">
            Unread:{" "}
            <span className="font-semibold text-white/85">{unreadCount}</span>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold">UniConnect Tip</h3>
          <p className="text-sm text-white/60 mt-2">
            Notifications refresh automatically every 2 seconds.
          </p>
        </Card>
      </div>

      {/* RIGHT */}
      <div className="lg:col-span-8 space-y-4">
        {items.length === 0 ? (
          <Card>
            <p className="text-sm text-white/60">No notifications yet.</p>
          </Card>
        ) : (
          items.map((n) => (
            <NotificationCard
              key={n.id}
              n={n}
              onOpen={() => handleOpen(n)}
              onDelete={() => handleDelete(n.id)}
            />
          ))
        )}
      </div>
    </motion.div>
  );
}

/* --------------------------
   UI Components
-------------------------- */

function Card({ children }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
      {children}
    </div>
  );
}

function NotificationCard({ n, onOpen, onDelete }) {
  return (
    <div
      className={`rounded-3xl border p-6 shadow-sm transition
      ${
        n.isRead
          ? "border-white/10 bg-[var(--card)]"
          : "border-[var(--accent-border)] bg-[var(--accent-soft)]"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-semibold flex items-center gap-2">
            {n.title}
            {!n.isRead && (
              <span className="text-xs px-2 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-red-300">
                NEW
              </span>
            )}
          </p>

          <p className="text-sm text-white/70 mt-2 whitespace-pre-line">
            {n.body}
          </p>

          <p className="text-xs text-white/40 mt-3">{n.time}</p>
        </div>

        <div className="flex gap-2 shrink-0">
          {n.link && (
            <button
              onClick={onOpen}
              className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-border)] hover:bg-white/10 text-sm font-semibold"
            >
              Open
            </button>
          )}

          <button
            onClick={onDelete}
            className="px-4 py-2 rounded-2xl border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 text-sm font-semibold"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
