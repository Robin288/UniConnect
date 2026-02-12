"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { getAllStudents, getUser } from "../lib/auth";
import { getPostsByStudent, likeFeedPost, deleteFeedPost } from "../lib/posts";

import {
  getConnectionState,
  sendRequest,
  cancelRequest,
  acceptRequest,
  rejectRequest,
  getConnections,
} from "../lib/connections";

export default function DashboardPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  // Discover students
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");

  // My posts
  const [myPosts, setMyPosts] = useState([]);

  // My connections list
  const [myConnections, setMyConnections] = useState([]);

  // Connection states map
  const [connectionStates, setConnectionStates] = useState({});

  /* -----------------------------
     INIT USER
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
     LOAD STUDENTS
  ----------------------------- */
  useEffect(() => {
    async function loadStudents() {
      if (!user?.email) return;

      const all = await getAllStudents();
      setStudents(all.filter((s) => s.email !== user.email));
    }

    loadStudents();
  }, [user]);

  /* -----------------------------
     LOAD POSTS
  ----------------------------- */
  useEffect(() => {
    async function loadMyPosts() {
      if (!user?.email) return;

      const posts = await getPostsByStudent(user.email);
      setMyPosts(posts);
    }

    loadMyPosts();
  }, [user]);

  /* -----------------------------
     LOAD CONNECTIONS
  ----------------------------- */
  useEffect(() => {
    async function loadConnections() {
      if (!user?.email) return;

      const list = await getConnections(user.email);
      setMyConnections(list);
    }

    loadConnections();
  }, [user]);

  /* -----------------------------
     LOAD CONNECTION STATES
  ----------------------------- */
  useEffect(() => {
    async function loadStates() {
      if (!user?.email) return;
      if (students.length === 0) return;

      const entries = await Promise.all(
        students.map(async (s) => {
          const state = await getConnectionState(user.email, s.email);
          return [s.email, state];
        })
      );

      setConnectionStates(Object.fromEntries(entries));
    }

    loadStates();
  }, [user, students]);

  /* -----------------------------
     REFRESH HELPERS
  ----------------------------- */
  async function refreshAll() {
    if (!user?.email) return;

    const [posts, conns] = await Promise.all([
      getPostsByStudent(user.email),
      getConnections(user.email),
    ]);

    setMyPosts(posts);
    setMyConnections(conns);

    const entries = await Promise.all(
      students.map(async (s) => {
        const state = await getConnectionState(user.email, s.email);
        return [s.email, state];
      })
    );

    setConnectionStates(Object.fromEntries(entries));
  }

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;

    return students.filter((s) => {
      const skillsText = Array.isArray(s.skills) ? s.skills.join(" ") : "";
      const fullText = `
        ${s.fullName || ""}
        ${s.university || ""}
        ${s.major || ""}
        ${skillsText}
      `.toLowerCase();

      return fullText.includes(q);
    });
  }, [students, search]);

  /* -----------------------------
     POST ACTIONS
  ----------------------------- */
  async function handleLike(postId) {
    await likeFeedPost(postId);
    await refreshAll();
  }

  async function handleDelete(postId) {
    if (!user) return;
    await deleteFeedPost(postId, user.email);
    await refreshAll();
  }

  /* -----------------------------
     CONNECTION ACTIONS
  ----------------------------- */
  async function handleConnect(targetEmail) {
    await sendRequest(user.email, targetEmail);
    await refreshAll();
  }

  async function handleCancel(targetEmail) {
    await cancelRequest(user.email, targetEmail);
    await refreshAll();
  }

  async function handleAccept(requesterEmail) {
    await acceptRequest(user.email, requesterEmail);
    await refreshAll();
  }

  async function handleReject(requesterEmail) {
    await rejectRequest(user.email, requesterEmail);
    await refreshAll();
  }

  /* -----------------------------
     LOADING UI
  ----------------------------- */
  if (loading) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
        <p className="text-white/70 text-sm">Loading dashboard...</p>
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
      {/* LEFT SIDEBAR */}
      <div className="lg:col-span-3 space-y-5">
        <Card>
          <div className="flex items-center gap-3">
            <Avatar url={user.photoURL} name={user.fullName} size="md" />

            <div className="min-w-0">
              <p className="font-semibold truncate">{user.fullName}</p>
              <p className="text-xs text-white/60 truncate">
                {user.university || "University"} • {user.major || "Student"}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <StatRow label="My Posts" value={myPosts.length} />
            <StatRow label="Connections" value={myConnections.length} />
            <StatRow label="Skills" value={user.skills?.length || 0} />
          </div>

          <div className="mt-6 space-y-3">
            <Link
              href="/home"
              className="block w-full text-center px-4 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold hover:opacity-90"
            >
              Open Home Feed
            </Link>

            <Link
              href="/connections"
              className="block w-full text-center px-4 py-3 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold"
            >
              Connections
            </Link>

            <Link
              href="/messages"
              className="block w-full text-center px-4 py-3 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold"
            >
              Messages
            </Link>

            <Link
              href="/profile"
              className="block w-full text-center px-4 py-3 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold"
            >
              Edit Profile
            </Link>
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold">⚡ Quick Tools</h3>
          <p className="text-sm text-white/60 mt-2">
            Improve your profile and plan your career using AI.
          </p>

          <div className="mt-4 space-y-3">
            <QuickLink
              href="/ai-summary"
              title="AI Summary"
              desc="Generate your About section"
            />
            <QuickLink
              href="/career-bot"
              title="Career Bot"
              desc="Get your study roadmap"
            />
          </div>
        </Card>
      </div>

      {/* CENTER PANEL */}
      <div className="lg:col-span-6 space-y-5">
        <Card>
          <h2 className="text-lg font-semibold">My Recent Posts</h2>
          <p className="text-sm text-white/60 mt-1">
            These are pulled from the same global feed as the Home page.
          </p>

          <div className="mt-5 space-y-4">
            {myPosts.length === 0 ? (
              <p className="text-sm text-white/50">
                You haven’t posted anything yet. Create a post from{" "}
                <Link
                  href="/home"
                  className="text-[var(--accent)] font-semibold hover:underline"
                >
                  Home Feed
                </Link>
                .
              </p>
            ) : (
              myPosts.slice(0, 6).map((post) => (
                <div
                  key={post.id}
                  className="rounded-3xl bg-white/5 border border-white/10 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{post.authorName}</p>
                      <p className="text-xs text-white/60">{post.time}</p>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => handleDelete(post.id)}
                      className="px-4 py-2 rounded-2xl border border-white/10 hover:border-red-500/40 hover:bg-red-500/10 text-sm font-semibold"
                    >
                      Delete
                    </motion.button>
                  </div>

                  <p className="mt-4 text-sm text-white/80 leading-relaxed whitespace-pre-line">
                    {post.content}
                  </p>

                  <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-sm text-white/60">
                    <button
                      className="hover:text-white transition"
                      onClick={() => handleLike(post.id)}
                    >
                      Like ({post.likes})
                    </button>

                    <button className="hover:text-white transition" disabled>
                      Comment (Soon)
                    </button>

                    <button className="hover:text-white transition" disabled>
                      Share (Soon)
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold">🔥 UniConnect MVP Notes</h3>
          <div className="mt-4 space-y-3 text-sm text-white/70">
            <p className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10">
              Home Feed is the main posting area (LinkedIn style).
            </p>
            <p className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10">
              Dashboard is for shortcuts, discovery, stats, and AI tools.
            </p>
          </div>
        </Card>
      </div>

      {/* RIGHT SIDEBAR */}
      <div className="lg:col-span-3 space-y-5">
        <Card>
          <h3 className="font-semibold">🔍 Discover Students</h3>
          <p className="text-sm text-white/60 mt-2">
            Find students by skills, major, or university.
          </p>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search: Python, AIML, UI/UX..."
            className="w-full mt-4 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-sm
            focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)]"
          />

          <div className="mt-4 space-y-3 max-h-[560px] overflow-y-auto pr-1">
            {filteredStudents.length === 0 ? (
              <p className="text-sm text-white/50">
                No students found. (Create another account to test)
              </p>
            ) : (
              filteredStudents.map((s) => (
                <StudentCard
                  key={s.email}
                  student={s}
                  state={connectionStates[s.email] || "none"}
                  onConnect={handleConnect}
                  onCancel={handleCancel}
                  onAccept={handleAccept}
                  onReject={handleReject}
                />
              ))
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

function QuickLink({ href, title, desc }) {
  return (
    <Link
      href={href}
      className="block px-4 py-3 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] transition"
    >
      <p className="font-semibold">{title}</p>
      <p className="text-xs text-white/60 mt-1">{desc}</p>
    </Link>
  );
}

/* --------------------------
   Avatar
-------------------------- */

function Avatar({ url, name, size = "md" }) {
  const letter = name?.trim()?.[0]?.toUpperCase() || "U";

  const box =
    size === "lg"
      ? "w-14 h-14 rounded-3xl"
      : size === "sm"
      ? "w-10 h-10 rounded-2xl"
      : "w-12 h-12 rounded-2xl";

  return (
    <div
      className={`${box} shrink-0 bg-[var(--accent-soft)] border border-[var(--accent-border)] overflow-hidden flex items-center justify-center`}
    >
      {url ? (
        <img
          src={url}
          alt={name || "User"}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="text-[var(--accent)] font-bold text-lg">{letter}</span>
      )}
    </div>
  );
}

/* --------------------------
   Student Card
-------------------------- */

function StudentCard({ student, state, onConnect, onCancel, onAccept, onReject }) {
  return (
    <div className="rounded-3xl bg-white/5 border border-white/10 p-4 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] transition">
      <div className="flex items-start gap-3">
        <Avatar url={student.photoURL} name={student.fullName} size="sm" />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <Link
              href={`/students/${encodeURIComponent(student.email)}`}
              className="min-w-0 block"
            >
              <p className="font-semibold text-sm truncate hover:underline">
                {student.fullName}
              </p>
              <p className="text-xs text-white/50 truncate">
                {student.university || "University"}
              </p>
              <p className="text-xs text-white/50 truncate">
                {student.major || "Student"}
              </p>
            </Link>

            <div className="shrink-0">
              {state === "connected" && (
                <div className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10 text-white/70 text-xs font-semibold">
                  Connected
                </div>
              )}

              {state === "requested" && (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onCancel(student.email)}
                  className="px-4 py-2 rounded-2xl border border-red-500/30 bg-red-500/10 text-red-300 font-semibold text-xs hover:bg-red-500/20"
                >
                  Cancel
                </motion.button>
              )}

              {state === "incoming" && (
                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onAccept(student.email)}
                    className="px-3 py-2 rounded-2xl bg-[var(--accent)] text-black font-semibold text-xs"
                  >
                    Accept
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onReject(student.email)}
                    className="px-3 py-2 rounded-2xl border border-white/10 bg-white/5 text-white/70 font-semibold text-xs hover:bg-white/10"
                  >
                    Reject
                  </motion.button>
                </div>
              )}

              {state === "none" && (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onConnect(student.email)}
                  className="px-4 py-2 rounded-2xl bg-[var(--accent)] text-black font-semibold text-xs"
                >
                  Connect
                </motion.button>
              )}
            </div>
          </div>

          {/* Skills preview */}
          {Array.isArray(student.skills) && student.skills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {student.skills.slice(0, 5).map((sk) => (
                <span
                  key={sk}
                  className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-white/70"
                >
                  {sk}
                </span>
              ))}

              {student.skills.length > 5 && (
                <span className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-white/50">
                  +{student.skills.length - 5}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
