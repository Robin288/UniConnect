"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "./lib/auth";

export default function HomePage() {
  const router = useRouter();

  // ✅ If already logged in → redirect to Home Feed
  useEffect(() => {
    async function check() {
      const u = await getUser();
      if (u) router.push("/home");
    }
    check();
  }, [router]);

  return (
    <div className="space-y-10">
      {/* HERO */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 md:p-10 shadow-sm overflow-hidden relative"
      >
        {/* Glow */}
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-[var(--accent)] opacity-20 blur-3xl rounded-full" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-[var(--accent)] opacity-10 blur-3xl rounded-full" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* LEFT TEXT */}
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-[var(--accent)]">
              UniConnect • University Networking Platform
            </p>

            <h1 className="text-4xl md:text-5xl font-bold leading-tight mt-3">
              Connect with students. <br />
              Build projects. <br />
              Grow your career with AI.
            </h1>

            <p className="text-white/70 mt-5 text-base leading-relaxed max-w-xl">
              UniConnect is a university-focused networking platform where
              students can generate professional profiles, explore career paths,
              and collaborate on projects — all powered by AI.
            </p>

            {/* ✅ UPDATED BUTTONS */}
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <Link
                href="/signup"
                className="px-6 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold hover:opacity-90 text-center"
              >
                Create Account
              </Link>

              <Link
                href="/login"
                className="px-6 py-3 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold text-center"
              >
                Login
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 text-xs text-white/60">
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10">
                AI-powered
              </span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10">
                Student-first
              </span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10">
                LinkedIn-style UI
              </span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10">
                Firebase + Firestore
              </span>
            </div>
          </div>

          {/* RIGHT MOCK CARD */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-sm"
            >
              <p className="text-sm font-semibold text-white/80">
                Example Student Profile
              </p>

              <div className="mt-4 flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center">
                  <span className="text-[var(--accent)] font-bold text-lg">
                    D
                  </span>
                </div>

                <div>
                  <p className="font-semibold">Dhruv</p>
                  <p className="text-xs text-white/60">BTech • AIML</p>
                </div>
              </div>

              <p className="mt-4 text-sm text-white/70 leading-relaxed">
                Passionate about building AI-powered applications and working on
                real-world projects. Currently exploring Machine Learning,
                Next.js, and UI/UX design.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <Chip text="Python" />
                <Chip text="Machine Learning" />
                <Chip text="React" />
                <Chip text="Next.js" />
                <Chip text="UI/UX" />
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <SmallCard title="AI Summary" desc="Generate About section" />
                <SmallCard title="Career Bot" desc="Study roadmap guidance" />
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* FEATURES */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.05 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <FeatureCard
          title="AI Profile Summary"
          desc="Students enter skills, projects, and achievements — UniConnect generates a professional About section instantly."
          tag="MVP Feature #1"
        />

        <FeatureCard
          title="AI Career Guidance Bot"
          desc="Chat with an AI assistant to get personalized career paths, study plans, and skill recommendations."
          tag="MVP Feature #2"
        />

        <FeatureCard
          title="Home Feed + Connections"
          desc="A LinkedIn-style feed where students can post updates, like posts, and connect with peers."
          tag="MVP Core"
        />
      </motion.section>

      {/* CTA */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="rounded-3xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-8 shadow-sm"
      >
        <h2 className="text-2xl font-bold text-[var(--accent)]">
          Ready to build your UniConnect profile?
        </h2>
        <p className="text-white/70 mt-2 max-w-2xl">
          Generate a professional student summary, explore career paths, and
          start building your academic identity — all in one place.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Link
            href="/signup"
            className="px-6 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold hover:opacity-90 text-center"
          >
            Start Now
          </Link>

          <Link
            href="/login"
            className="px-6 py-3 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-white/5 font-semibold text-center"
          >
            Login
          </Link>
        </div>
      </motion.section>

      {/* FOOTER */}
      <footer className="text-center text-xs text-white/40 pb-6">
        © {new Date().getFullYear()} UniConnect • Minor Project Demo
      </footer>
    </div>
  );
}

/* --------------------------
   Small Components
-------------------------- */

function Chip({ text }) {
  return (
    <span className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-white/75">
      {text}
    </span>
  );
}

function FeatureCard({ title, desc, tag }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
      <p className="text-xs text-[var(--accent)] font-semibold">{tag}</p>
      <h3 className="text-lg font-bold mt-2">{title}</h3>
      <p className="text-sm text-white/70 mt-3 leading-relaxed">{desc}</p>
    </div>
  );
}

function SmallCard({ title, desc }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="font-semibold text-sm">{title}</p>
      <p className="text-xs text-white/60 mt-1">{desc}</p>
    </div>
  );
}
