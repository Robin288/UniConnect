"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { getAllStudents, getUser } from "../lib/auth";
import {
  createFeedPost,
  deleteFeedPost,
  getFeedPosts,
  likeFeedPost,
} from "../lib/posts";

export default function HomeFeedPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  const [postText, setPostText] = useState("");
  const [feed, setFeed] = useState([]);

  const [students, setStudents] = useState([]);
  const [posting, setPosting] = useState(false);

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

  // ✅ Load feed (ASYNC)
  async function refreshFeed() {
    const posts = await getFeedPosts();
    setFeed(posts);
  }

  useEffect(() => {
    refreshFeed();
  }, []);

  // ✅ Auto refresh feed (LinkedIn style)
  useEffect(() => {
    const t = setInterval(() => {
      refreshFeed();
    }, 2500);

    return () => clearInterval(t);
  }, []);

  // Load students for "Who to follow"
  useEffect(() => {
    async function loadStudents() {
      if (!user?.email) return;

      const all = await getAllStudents();
      const filtered = all.filter((s) => s.email !== user.email);

      setStudents(filtered);
    }

    loadStudents();
  }, [user]);

  async function handleCreatePost() {
    if (!user) return;
    if (!postText.trim()) return;
    if (posting) return;

    setPosting(true);

    await createFeedPost({
      content: postText.trim(),
      authorEmail: user.email,
      authorName: user.fullName || "Student",
    });

    setPostText("");
    await refreshFeed();
    setPosting(false);
  }

  async function handleLike(postId) {
    await likeFeedPost(postId);
    await refreshFeed();
  }

  async function handleDelete(postId) {
    if (!user) return;

    await deleteFeedPost(postId, user.email);
    await refreshFeed();
  }

  const sortedFeed = useMemo(() => {
    return [...feed].sort((a, b) => b.createdAt - a.createdAt);
  }, [feed]);

  // Trending skills
  const trendingSkills = useMemo(() => {
    const map = new Map();

    students.forEach((s) => {
      if (!Array.isArray(s.skills)) return;
      s.skills.forEach((sk) => {
        const key = sk.trim().toLowerCase();
        if (!key) return;
        map.set(key, (map.get(key) || 0) + 1);
      });
    });

    const arr = Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return arr.map(([skill, count]) => ({
      skill: skill[0].toUpperCase() + skill.slice(1),
      count,
    }));
  }, [students]);

  if (loading) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
        <p className="text-white/70 text-sm">Loading home feed...</p>
      </div>
    );
  }

  if (!user) return null;

  const whoToFollow = students.slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      {/* LEFT SIDEBAR */}
      <div className="lg:col-span-3 space-y-5">
        <Card>
          <h2 className="font-semibold">👋 Home Feed</h2>
          <p className="text-sm text-white/60 mt-2">
            Post updates and discover what other students are building.
          </p>

          <div className="mt-4 space-y-3">
            <Link
              href="/dashboard"
              className="block w-full text-center px-4 py-3 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold"
            >
              Dashboard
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
          <h3 className="font-semibold">⚡ AI Tools</h3>

          <div className="mt-4 space-y-3">
            <Link
              href="/ai-summary"
              className="block px-4 py-3 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] transition"
            >
              <p className="font-semibold">AI Summary</p>
              <p className="text-xs text-white/60 mt-1">
                Generate your About section
              </p>
            </Link>

            <Link
              href="/career-bot"
              className="block px-4 py-3 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] transition"
            >
              <p className="font-semibold">Career Bot</p>
              <p className="text-xs text-white/60 mt-1">
                Get your study roadmap
              </p>
            </Link>
          </div>
        </Card>
      </div>

      {/* CENTER FEED */}
      <div className="lg:col-span-6 space-y-5">
        <Card>
          <h2 className="text-lg font-semibold">Start a Post</h2>

          <textarea
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            rows={4}
            placeholder="Share something you built, learned, or achieved..."
            className="w-full mt-4 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-sm resize-none
            focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)]"
          />

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-xs text-white/40">
              Feed refreshes automatically.
            </p>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleCreatePost}
              disabled={posting}
              className="px-5 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold disabled:opacity-50"
            >
              {posting ? "Posting..." : "Post"}
            </motion.button>
          </div>
        </Card>

        {sortedFeed.length === 0 ? (
          <Card>
            <p className="text-white/60 text-sm">
              No posts yet. Create the first one 🚀
            </p>
          </Card>
        ) : (
          sortedFeed.map((post, idx) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.03 }}
            >
              <PostCard
                post={post}
                viewerEmail={user.email}
                onLike={() => handleLike(post.id)}
                onDelete={() => handleDelete(post.id)}
              />
            </motion.div>
          ))
        )}
      </div>

      {/* RIGHT SIDEBAR */}
      <div className="lg:col-span-3 space-y-5">
        <Card>
          <h3 className="font-semibold">👥 Who to follow</h3>
          <p className="text-sm text-white/60 mt-2">
            Students you can connect with.
          </p>

          <div className="mt-4 space-y-3">
            {whoToFollow.length === 0 ? (
              <p className="text-sm text-white/50">
                No students yet. Create more accounts to test.
              </p>
            ) : (
              whoToFollow.map((s) => (
                <WhoToFollowCard key={s.email} student={s} />
              ))
            )}
          </div>
        </Card>

        <Card>
          <h3 className="font-semibold">🔥 Trending Skills</h3>
          <p className="text-sm text-white/60 mt-2">
            Most common skills on UniConnect.
          </p>

          <div className="mt-4 space-y-2">
            {trendingSkills.length === 0 ? (
              <p className="text-sm text-white/50">
                Add skills to profiles to see trends.
              </p>
            ) : (
              trendingSkills.map((t) => (
                <div
                  key={t.skill}
                  className="flex items-center justify-between text-sm px-4 py-3 rounded-2xl bg-white/5 border border-white/10"
                >
                  <span className="text-white/80 font-semibold">{t.skill}</span>
                  <span className="text-white/50">{t.count}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </motion.div>
  );
}

/* --------------------------
   Components
-------------------------- */

function Card({ children }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
      {children}
    </div>
  );
}

function PostCard({ post, viewerEmail, onLike, onDelete }) {
  const avatar = post.authorName?.trim()?.[0]?.toUpperCase() || "U";
  const isOwner = post.authorEmail === viewerEmail;

  return (
    <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-11 h-11 shrink-0 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center">
            <span className="text-[var(--accent)] font-bold">{avatar}</span>
          </div>

          <div className="min-w-0">
            <Link
              href={`/students/${encodeURIComponent(post.authorEmail)}`}
              className="font-semibold hover:underline block truncate"
            >
              {post.authorName}
            </Link>
            <p className="text-xs text-white/60">{post.time}</p>
          </div>
        </div>

        {isOwner && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={onDelete}
            className="shrink-0 px-4 py-2 rounded-2xl border border-white/10 hover:border-red-500/40 hover:bg-red-500/10 text-sm font-semibold"
          >
            Delete
          </motion.button>
        )}
      </div>

      {/* Content */}
      <p className="mt-4 text-sm text-white/80 leading-relaxed whitespace-pre-line">
        {post.content}
      </p>

      {/* Footer */}
      <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-sm text-white/60">
        <button className="hover:text-white transition" onClick={onLike}>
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
  );
}

function WhoToFollowCard({ student }) {
  const avatar = student.fullName?.trim()?.[0]?.toUpperCase() || "S";

  return (
    <Link
      href={`/students/${encodeURIComponent(student.email)}`}
      className="block rounded-3xl bg-white/5 border border-white/10 p-4 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] transition"
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 shrink-0 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center">
          <span className="text-[var(--accent)] font-bold">{avatar}</span>
        </div>

        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">{student.fullName}</p>
          <p className="text-xs text-white/50 truncate">
            {student.university || "University"}
          </p>
          <p className="text-xs text-white/50 truncate">
            {student.major || "Student"}
          </p>
        </div>
      </div>
    </Link>
  );
}
