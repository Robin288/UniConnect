"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { getAllStudents, getUser } from "../lib/auth";
import {
  getIncomingRequests,
  getOutgoingRequests,
  acceptRequest,
  rejectRequest,
  getConnections,
} from "../lib/connections";

import { addNotification } from "../lib/notifications";

export default function ConnectionsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState(null);
  const [students, setStudents] = useState([]);

  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [connections, setConnectionsList] = useState([]);

  /* -----------------------------
     Protect
  ----------------------------- */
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

  /* -----------------------------
     Load everything
  ----------------------------- */
  useEffect(() => {
    async function load() {
      if (!user?.email) return;

      const all = await getAllStudents();
      setStudents(all);

      await refresh(user.email);
    }

    load();
  }, [user]);

  async function refresh(email) {
    if (!email) return;

    const [inc, out, conns] = await Promise.all([
      getIncomingRequests(email),
      getOutgoingRequests(email),
      getConnections(email),
    ]);

    setIncoming(inc);
    setOutgoing(out);
    setConnectionsList(conns);
  }

  const studentMap = useMemo(() => {
    const m = {};
    students.forEach((s) => {
      m[s.email] = s;
    });
    return m;
  }, [students]);

  async function handleAccept(fromEmail) {
    if (!user?.email) return;

    await acceptRequest(user.email, fromEmail);

    await addNotification({
      to: fromEmail,
      type: "connection",
      title: "✅ Connection Accepted",
      body: `${user.fullName} accepted your connection request.`,
      link: `/students/${encodeURIComponent(user.email)}`,
    });

    await refresh(user.email);
  }

  async function handleReject(fromEmail) {
    if (!user?.email) return;

    await rejectRequest(user.email, fromEmail);
    await refresh(user.email);
  }

  /* -----------------------------
     Loading
  ----------------------------- */
  if (loading) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
        <p className="text-white/70 text-sm">Loading connections...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 2xl:gap-8"
    >
      {/* LEFT */}
      <div className="lg:col-span-4 space-y-5">
        <Card>
          <h1 className="text-xl font-bold">🤝 Connections</h1>
          <p className="text-sm text-white/60 mt-2">
            Accept requests, manage your network, and build teams.
          </p>

          <Link
            href="/dashboard"
            className="inline-block mt-5 px-5 py-3 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold"
          >
            Back to Dashboard
          </Link>
        </Card>

        <Card>
          <h3 className="font-semibold">Stats</h3>
          <div className="mt-4 space-y-2 text-sm">
            <StatRow label="Incoming Requests" value={incoming.length} />
            <StatRow label="Outgoing Requests" value={outgoing.length} />
            <StatRow label="Connections" value={connections.length} />
          </div>
        </Card>
      </div>

      {/* RIGHT */}
      <div className="lg:col-span-8 space-y-6">
        {/* Incoming */}
        <Card>
          <h2 className="text-lg font-semibold">Incoming Requests</h2>

          <div className="mt-4 space-y-3">
            {incoming.length === 0 ? (
              <p className="text-sm text-white/50">No incoming requests.</p>
            ) : (
              incoming.map((fromEmail) => {
                const sender = studentMap[fromEmail];

                return (
                  <RequestCard
                    key={fromEmail}
                    student={sender}
                    email={fromEmail}
                    onAccept={() => handleAccept(fromEmail)}
                    onReject={() => handleReject(fromEmail)}
                  />
                );
              })
            )}
          </div>
        </Card>

        {/* Outgoing */}
        <Card>
          <h2 className="text-lg font-semibold">Outgoing Requests</h2>

          <div className="mt-4 space-y-3">
            {outgoing.length === 0 ? (
              <p className="text-sm text-white/50">No outgoing requests.</p>
            ) : (
              outgoing.map((toEmail) => {
                const receiver = studentMap[toEmail];

                return (
                  <StatusCard
                    key={toEmail}
                    student={receiver}
                    email={toEmail}
                    status="Pending"
                    badge="⏳"
                  />
                );
              })
            )}
          </div>
        </Card>

        {/* Connected */}
        <Card>
          <h2 className="text-lg font-semibold">My Connections</h2>

          <div className="mt-4 space-y-3">
            {connections.length === 0 ? (
              <p className="text-sm text-white/50">
                No connections yet. Send requests from Dashboard.
              </p>
            ) : (
              connections.map((email) => {
                const s = studentMap[email];

                return (
                  <Link
                    key={email}
                    href={`/students/${encodeURIComponent(email)}`}
                    className="block rounded-3xl bg-white/5 border border-white/10 p-4 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] transition"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar url={s?.photoURL} name={s?.fullName || email} />

                      <div className="min-w-0">
                        <p className="font-semibold truncate">
                          {s?.fullName || email}
                        </p>
                        <p className="text-xs text-white/60 truncate">
                          {s?.university || "University"} •{" "}
                          {s?.major || "Student"}
                        </p>
                      </div>

                      <div className="ml-auto px-4 py-2 rounded-2xl bg-white/5 border border-white/10 text-xs font-semibold text-white/70">
                        Connected
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </Card>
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

function StatRow({ label, value }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-white/60">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function Avatar({ url, name }) {
  const letter = name?.trim()?.[0]?.toUpperCase() || "U";

  return (
    <div className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] overflow-hidden flex items-center justify-center shrink-0">
      {url ? (
        <img src={url} alt={name || "User"} className="w-full h-full object-cover" />
      ) : (
        <span className="text-[var(--accent)] font-bold">{letter}</span>
      )}
    </div>
  );
}

function RequestCard({ student, email, onAccept, onReject }) {
  return (
    <div className="rounded-3xl bg-white/5 border border-white/10 p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar url={student?.photoURL} name={student?.fullName || email} />

          <div className="min-w-0">
            <p className="font-semibold truncate">{student?.fullName || email}</p>
            <p className="text-xs text-white/60 truncate">
              {student?.university || "University"} • {student?.major || "Student"}
            </p>
            <p className="text-xs text-white/40 mt-1">Pending request</p>
          </div>
        </div>

        <div className="flex gap-2 shrink-0">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onAccept}
            className="px-4 py-2 rounded-2xl bg-[var(--accent)] text-black font-semibold text-sm"
          >
            Accept
          </motion.button>

          <button
            onClick={onReject}
            className="px-4 py-2 rounded-2xl border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 text-sm font-semibold"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}

function StatusCard({ student, email, status, badge }) {
  return (
    <div className="rounded-3xl bg-white/5 border border-white/10 p-4">
      <div className="flex items-center gap-3">
        <Avatar url={student?.photoURL} name={student?.fullName || email} />

        <div className="min-w-0">
          <p className="font-semibold truncate">{student?.fullName || email}</p>
          <p className="text-xs text-white/60 truncate">
            {student?.university || "University"} • {student?.major || "Student"}
          </p>
        </div>

        <div className="ml-auto px-4 py-2 rounded-2xl bg-white/5 border border-white/10 text-xs font-semibold text-white/70">
          {badge} {status}
        </div>
      </div>
    </div>
  );
}
