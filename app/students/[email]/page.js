"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { getAllStudents, getUser } from "../../lib/auth";
import { getPostsByStudent } from "../../lib/posts";

import {
  getConnectionState,
  sendRequest,
  cancelRequest,
  acceptRequest,
  rejectRequest,
} from "../../lib/connections";

export default function StudentProfilePage() {
  const params = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(true);

  const [viewer, setViewer] = useState(null);
  const [student, setStudent] = useState(null);

  const [posts, setPosts] = useState([]);

  const [state, setState] = useState("none"); // none | requested | incoming | connected

  const email = useMemo(() => {
    try {
      return decodeURIComponent(params.email || "");
    } catch {
      return params.email || "";
    }
  }, [params.email]);

  /* -----------------------------
     Protect page (ASYNC)
  ----------------------------- */
  useEffect(() => {
    async function init() {
      const u = await getUser();

      if (!u) {
        router.replace("/login");
        return;
      }

      setViewer(u);
      setLoading(false);
    }

    init();
  }, [router]);

  /* -----------------------------
     Load student data (ASYNC)
  ----------------------------- */
  useEffect(() => {
    async function loadStudent() {
      if (!email) return;

      const all = await getAllStudents();
      const found = all.find((s) => s.email === email);

      if (!found) {
        setStudent(null);
        return;
      }

      setStudent(found);
    }

    loadStudent();
  }, [email]);

  /* -----------------------------
     Load student's posts (ASYNC)
  ----------------------------- */
  useEffect(() => {
    async function loadPosts() {
      if (!email) return;

      const p = await getPostsByStudent(email);
      setPosts(p);
    }

    loadPosts();
  }, [email]);

  /* -----------------------------
     Load connection state (ASYNC)
  ----------------------------- */
  useEffect(() => {
    async function loadState() {
      if (!viewer?.email || !email) return;

      const s = await getConnectionState(viewer.email, email);
      setState(s);
    }

    loadState();
  }, [viewer, email]);

  async function refreshState() {
    if (!viewer?.email || !email) return;
    const s = await getConnectionState(viewer.email, email);
    setState(s);
  }

  /* -----------------------------
     Connection actions (ASYNC)
  ----------------------------- */
  async function handleConnect() {
    if (!viewer?.email || !email) return;

    await sendRequest(viewer.email, email);
    await refreshState();
  }

  async function handleCancel() {
    if (!viewer?.email || !email) return;

    await cancelRequest(viewer.email, email);
    await refreshState();
  }

  async function handleAccept() {
    if (!viewer?.email || !email) return;

    await acceptRequest(viewer.email, email);
    await refreshState();
  }

  async function handleReject() {
    if (!viewer?.email || !email) return;

    await rejectRequest(viewer.email, email);
    await refreshState();
  }

  /* -----------------------------
     Loading UI
  ----------------------------- */
  if (loading) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
        <p className="text-white/70 text-sm">Loading profile...</p>
      </div>
    );
  }

  if (!viewer) return null;

  if (!student) {
    return (
      <div className="space-y-5">
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
          <h1 className="text-2xl font-bold">Student not found</h1>
          <p className="text-sm text-white/60 mt-2">
            This student does not exist in UniConnect accounts.
          </p>

          <Link
            href="/dashboard"
            className="inline-block mt-5 px-5 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const avatarLetter = student.fullName?.trim()?.[0]?.toUpperCase() || "U";

  const skills =
    Array.isArray(student.skills) && student.skills.length > 0
      ? student.skills
      : [];

  const projects =
    Array.isArray(student.projects) && student.projects.length > 0
      ? student.projects
      : [];

  const profilePic = student.profilePic || student.photoURL || "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      {/* LEFT PROFILE CARD */}
      <div className="lg:col-span-4 space-y-5">
        <Card>
          <div className="flex items-center gap-4">
            {/* Profile picture */}
            {profilePic ? (
              <img
                src={profilePic}
                alt="Profile"
                className="w-16 h-16 rounded-3xl object-cover border border-white/10"
              />
            ) : (
              <div className="w-16 h-16 rounded-3xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center">
                <span className="text-[var(--accent)] font-bold text-2xl">
                  {avatarLetter}
                </span>
              </div>
            )}

            <div className="min-w-0">
              <p className="text-lg font-bold truncate">{student.fullName}</p>
              <p className="text-sm text-white/60 truncate">{student.email}</p>
            </div>
          </div>

          <div className="mt-5 space-y-3 text-sm">
            <InfoRow label="University" value={student.university || "—"} />
            <InfoRow label="Major" value={student.major || "—"} />
          </div>

          {/* CONNECT BUTTONS */}
          <div className="mt-6 space-y-3">
            {state === "connected" && (
              <div className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-center font-semibold text-white/70">
                🤝 Connected
              </div>
            )}

            {state === "requested" && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleCancel}
                className="w-full px-4 py-3 rounded-2xl border border-red-500/30 bg-red-500/10 text-red-300 font-semibold hover:bg-red-500/20"
              >
                Cancel Request
              </motion.button>
            )}

            {state === "incoming" && (
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleAccept}
                  className="px-4 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold"
                >
                  Accept
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleReject}
                  className="px-4 py-3 rounded-2xl border border-white/10 bg-white/5 text-white/70 font-semibold hover:bg-white/10"
                >
                  Reject
                </motion.button>
              </div>
            )}

            {state === "none" && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleConnect}
                className="w-full px-4 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold"
              >
                Connect
              </motion.button>
            )}

            <button
              disabled
              className="w-full px-4 py-3 rounded-2xl border border-white/10 text-white/40 font-semibold cursor-not-allowed"
            >
              Message (Soon)
            </button>

            <Link
              href="/messages"
              className="block w-full text-center px-4 py-3 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold"
            >
              Go to Messages
            </Link>
          </div>
        </Card>

        {/* Skills */}
        <Card>
          <h3 className="font-semibold">Skills</h3>

          {skills.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {skills.map((sk) => (
                <span
                  key={sk}
                  className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-white/70"
                >
                  {sk}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-white/50 mt-3">No skills added yet.</p>
          )}
        </Card>

        <Link
          href="/dashboard"
          className="block text-center px-5 py-3 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold"
        >
          Back to Dashboard
        </Link>
      </div>

      {/* RIGHT SIDE */}
      <div className="lg:col-span-8 space-y-5">
        {/* About + Projects */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* About */}
          <Card>
            <h2 className="text-lg font-semibold">About</h2>
            <p className="text-sm text-white/60 mt-1">
              Student bio and introduction.
            </p>

            <p className="mt-4 text-sm text-white/80 leading-relaxed whitespace-pre-line">
              {student.bio?.trim()
                ? student.bio
                : "No bio added yet. This student hasn't written their intro."}
            </p>
          </Card>

          {/* Projects */}
          <Card>
            <h2 className="text-lg font-semibold">Projects</h2>
            <p className="text-sm text-white/60 mt-1">
              Things they’ve built and shared.
            </p>

            {projects.length === 0 ? (
              <p className="text-sm text-white/50 mt-4">
                No projects added yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {projects.map((p, idx) => {
                  // supports both formats:
                  // old: "My project"
                  // new: { title, link }
                  const title =
                    typeof p === "string"
                      ? p
                      : p?.title || `Project ${idx + 1}`;

                  const link = typeof p === "object" ? p?.link : "";

                  return (
                    <div
                      key={`${title}-${idx}`}
                      className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                    >
                      <p className="font-semibold text-sm text-white/85">
                        {title}
                      </p>

                      {link ? (
                        <a
                          href={link}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-[var(--accent)] hover:underline break-all mt-1 block"
                        >
                          {link}
                        </a>
                      ) : (
                        <p className="text-xs text-white/40 mt-1">
                          No link provided.
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Posts */}
        <Card>
          <h2 className="text-lg font-semibold">{student.fullName}'s Posts</h2>
          <p className="text-sm text-white/60 mt-1">
            Posts created by this student inside UniConnect.
          </p>
        </Card>

        {posts.length === 0 ? (
          <Card>
            <p className="text-sm text-white/60">
              This student has not posted anything yet.
            </p>
          </Card>
        ) : (
          posts.map((post, idx) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.03 }}
            >
              <Card>
                <p className="font-semibold">{post.authorName}</p>
                <p className="text-xs text-white/60">{post.time}</p>

                <p className="mt-4 text-sm text-white/80 leading-relaxed whitespace-pre-line">
                  {post.content}
                </p>

                <div className="mt-5 pt-4 border-t border-white/10 text-sm text-white/60">
                  Likes: {post.likes}
                </div>
              </Card>
            </motion.div>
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

function InfoRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-white/60">{label}</span>
      <span className="font-semibold text-white/85 text-right">{value}</span>
    </div>
  );
}
