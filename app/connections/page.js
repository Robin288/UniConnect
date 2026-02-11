"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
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

  const [incoming, setIncoming] = useState([]); // emails
  const [outgoing, setOutgoing] = useState([]); // emails
  const [connections, setConnectionsList] = useState([]); // emails

  // ✅ Protect (ASYNC)
  useEffect(() => {
    async function init() {
      const u = await getUser();

      if (!u) {
        router.push("/login");
        return;
      }

      setUser(u);
      setLoading(false);
    }

    init();
  }, [router]);

  // Load everything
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

  function getStudentByEmail(email) {
    return students.find((s) => s.email === email);
  }

  async function handleAccept(fromEmail) {
    if (!user?.email) return;

    await acceptRequest(user.email, fromEmail);

    // Notify sender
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

  // Loading state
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
      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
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
                const sender = getStudentByEmail(fromEmail);

                return (
                  <RequestCard
                    key={fromEmail}
                    title={sender?.fullName || fromEmail}
                    subtitle={sender?.major || "Student"}
                    time={"Pending request"}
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
                const receiver = getStudentByEmail(toEmail);

                return (
                  <SimpleCard
                    key={toEmail}
                    title={receiver?.fullName || toEmail}
                    subtitle="Pending"
                    time="Waiting..."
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
                const s = getStudentByEmail(email);

                return (
                  <Link
                    key={email}
                    href={`/students/${encodeURIComponent(email)}`}
                    className="block rounded-3xl bg-white/5 border border-white/10 p-4 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] transition"
                  >
                    <p className="font-semibold">{s?.fullName || email}</p>
                    <p className="text-xs text-white/60 mt-1">
                      {s?.university || "University"} •{" "}
                      {s?.major || "Student"}
                    </p>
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

function RequestCard({ title, subtitle, time, onAccept, onReject }) {
  return (
    <div className="rounded-3xl bg-white/5 border border-white/10 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{title}</p>
          <p className="text-xs text-white/60 mt-1">{subtitle}</p>
          <p className="text-xs text-white/40 mt-2">{time}</p>
        </div>

        <div className="flex gap-2">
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

function SimpleCard({ title, subtitle, time }) {
  return (
    <div className="rounded-3xl bg-white/5 border border-white/10 p-4">
      <p className="font-semibold">{title}</p>
      <p className="text-xs text-white/60 mt-1">{subtitle}</p>
      <p className="text-xs text-white/40 mt-2">{time}</p>
    </div>
  );
}
