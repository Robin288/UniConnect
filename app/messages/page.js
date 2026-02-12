"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { getUser } from "../lib/auth";
import { getAllStudents } from "../lib/auth";

import { getConnections } from "../lib/connections";

import {
  getChatPartners,
  getConversation,
  sendMessage,
  clearConversation,
  markConversationRead,
} from "../lib/messages";

export default function MessagesPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState(null);

  const [connections, setConnections] = useState([]);
  const [students, setStudents] = useState([]);

  const [partners, setPartners] = useState([]);

  const [activeEmail, setActiveEmail] = useState("");
  const [messages, setMessages] = useState([]);

  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const bottomRef = useRef(null);

  // -----------------------------
  // Protect page + load user
  // -----------------------------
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

  // -----------------------------
  // Load directory + connections
  // -----------------------------
  useEffect(() => {
    async function loadData() {
      if (!user?.email) return;

      const [allStudents, myConnections] = await Promise.all([
        getAllStudents(),
        getConnections(user.email),
      ]);

      setStudents(allStudents || []);
      setConnections(myConnections || []);
    }

    loadData();
  }, [user]);

  // -----------------------------
  // Load chat partners list
  // -----------------------------
  useEffect(() => {
    async function loadPartners() {
      if (!user?.email) return;

      const p = await getChatPartners(user.email);
      setPartners(p || []);
    }

    loadPartners();
  }, [user]);

  // -----------------------------
  // Auto choose first chat
  // -----------------------------
  useEffect(() => {
    if (!user?.email) return;

    if (!activeEmail) {
      // Prefer someone you already chatted with
      if (partners.length > 0) {
        setActiveEmail(partners[0]);
        return;
      }

      // Otherwise pick first connection
      if (connections.length > 0) {
        setActiveEmail(connections[0]);
      }
    }
  }, [user, partners, connections, activeEmail]);

  // -----------------------------
  // Load conversation
  // -----------------------------
  async function refreshConversation() {
    if (!user?.email || !activeEmail) return;

    const convo = await getConversation(user.email, activeEmail);
    setMessages(convo || []);

    // mark read
    await markConversationRead(user.email, activeEmail);
  }

  useEffect(() => {
    if (!user?.email || !activeEmail) return;
    refreshConversation();
  }, [user, activeEmail]);

  // Auto refresh chat every 2 seconds
  useEffect(() => {
    if (!user?.email || !activeEmail) return;

    const t = setInterval(() => {
      refreshConversation();
    }, 2000);

    return () => clearInterval(t);
  }, [user, activeEmail]);

  // Scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // -----------------------------
  // Helpers
  // -----------------------------
  function getStudent(email) {
    return students.find((s) => s.email === email);
  }

  const activeStudent = useMemo(() => {
    if (!activeEmail) return null;
    return getStudent(activeEmail);
  }, [activeEmail, students]);

  const activeName =
    activeStudent?.fullName || activeEmail || "Select a chat";

  // -----------------------------
  // Send
  // -----------------------------
  async function handleSend() {
    if (!user?.email || !activeEmail) return;

    // Only allow messaging if connected
    if (!connections.includes(activeEmail)) {
      alert("You can only message connected students.");
      return;
    }

    if (!text.trim()) return;

    setSending(true);

    await sendMessage(user.email, activeEmail, text);
    setText("");

    await refreshConversation();

    // refresh partners list
    const p = await getChatPartners(user.email);
    setPartners(p || []);

    setSending(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  // -----------------------------
  // Clear chat
  // -----------------------------
  async function handleClearChat() {
    if (!user?.email || !activeEmail) return;

    const ok = confirm("Clear this conversation?");
    if (!ok) return;

    await clearConversation(user.email, activeEmail);

    await refreshConversation();

    const p = await getChatPartners(user.email);
    setPartners(p || []);
  }

  // -----------------------------
  // Loading
  // -----------------------------
  if (loading) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
        <p className="text-white/70 text-sm">Loading messages...</p>
      </div>
    );
  }

  if (!user) return null;

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      {/* LEFT LIST */}
      <div className="lg:col-span-4 space-y-5">
        <Card>
          <h1 className="text-xl font-bold">💬 Messages</h1>
          <p className="text-sm text-white/60 mt-2">
            Chat with students you are connected with.
          </p>

          <Link
            href="/dashboard"
            className="inline-block mt-4 px-4 py-2 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] text-sm font-semibold"
          >
            Back to Dashboard
          </Link>
        </Card>

        <Card>
          <h3 className="font-semibold">Your Connections</h3>
          <p className="text-sm text-white/60 mt-2">
            Select a connected student to start chatting.
          </p>

          {connections.length === 0 ? (
            <p className="text-sm text-white/50 mt-4">
              You have no connections yet.
            </p>
          ) : (
            <div className="mt-4 space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {connections.map((email) => {
                const s = getStudent(email);
                const name = s?.fullName || email;
                const major = s?.major || "Student";
                const uni = s?.university || "University";

                const active = activeEmail === email;

                return (
                  <button
                    key={email}
                    onClick={() => setActiveEmail(email)}
                    className={`w-full text-left px-4 py-3 rounded-2xl border transition
                    ${
                      active
                        ? "bg-[var(--accent-soft)] border-[var(--accent-border)]"
                        : "bg-white/5 border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
                    }`}
                  >
                    <p className="font-semibold text-sm truncate">{name}</p>
                    <p className="text-xs text-white/60 truncate">
                      {uni} • {major}
                    </p>

                    {/* Extra label if already chatted */}
                    {partners.includes(email) && (
                      <p className="text-[11px] text-white/40 mt-1">
                        Recent chat
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* RIGHT CHAT */}
      <div className="lg:col-span-8 space-y-5">
        <Card>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold truncate">{activeName}</h2>
              <p className="text-sm text-white/60 mt-1 truncate">
                {activeEmail || "No chat selected"}
              </p>
            </div>

            <div className="flex gap-2">
              {activeEmail && (
                <Link
                  href={`/students/${encodeURIComponent(activeEmail)}`}
                  className="px-4 py-2 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] text-sm font-semibold"
                >
                  View Profile
                </Link>
              )}

              {activeEmail && (
                <button
                  onClick={handleClearChat}
                  className="px-4 py-2 rounded-2xl border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20 text-sm font-semibold"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </Card>

        {/* Messages */}
        <Card>
          {!activeEmail ? (
            <p className="text-sm text-white/60">
              Select a connection from the left to start chatting.
            </p>
          ) : !connections.includes(activeEmail) ? (
            <p className="text-sm text-white/60">
              You can only message connected students.
            </p>
          ) : messages.length === 0 ? (
            <p className="text-sm text-white/60">No messages yet. Say hi 👋</p>
          ) : (
            <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
              {messages.map((m) => {
                const mine = m.from === user.email;

                return (
                  <div
                    key={m.id}
                    className={`flex ${mine ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[78%] px-4 py-3 rounded-3xl border text-sm whitespace-pre-line
                      ${
                        mine
                          ? "bg-[var(--accent-soft)] border-[var(--accent-border)] text-white"
                          : "bg-white/5 border-white/10 text-white/80"
                      }`}
                    >
                      <p>{m.text}</p>
                      <p className="text-[11px] text-white/50 mt-2">{m.time}</p>
                    </div>
                  </div>
                );
              })}

              <div ref={bottomRef} />
            </div>
          )}
        </Card>

        {/* Composer */}
        <Card>
          <div className="flex gap-3">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              placeholder={
                activeEmail ? "Write a message..." : "Select a student to chat..."
              }
              disabled={
                !activeEmail ||
                !connections.includes(activeEmail) ||
                sending
              }
              className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-sm resize-none
              focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)]
              disabled:opacity-40 disabled:cursor-not-allowed"
            />

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleSend}
              disabled={
                !activeEmail ||
                !connections.includes(activeEmail) ||
                sending
              }
              className="px-6 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold
              disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {sending ? "Sending..." : "Send"}
            </motion.button>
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
