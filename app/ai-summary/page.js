"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useRouter } from "next/navigation";

import { getUser } from "../lib/auth";

export default function AISummaryPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);

  const [form, setForm] = useState({
    fullName: "",
    university: "",
    major: "",
    year: "",
    skills: "",
    projects: "",
    achievements: "",
    interests: "",
  });

  const [tone, setTone] = useState("Professional");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function init() {
      const u = await getUser();

      if (!u) {
        router.replace("/login");
        return;
      }

      setUser(u);

      setForm((prev) => ({
        ...prev,
        fullName: u.fullName || "",
        university: u.university || "",
        major: u.major || "",
        year: u.year || "",
        skills: Array.isArray(u.skills) ? u.skills.join(", ") : "",
      }));
    }

    init();
  }, [router]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleGenerate() {
    setError("");
    setSummary("");
    setCopied(false);

    if (!form.fullName.trim()) {
      setError("Please enter your name.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/ai-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, tone }),
      });

      const rawText = await res.text();

      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = {};
      }

      if (!res.ok) {
        throw new Error(data?.error || "AI Summary failed.");
      }

      setSummary(data.summary || "");
    } catch (err) {
      setError(err.message || "Could not connect to AI server.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!summary) return;
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleUseProfileSkills() {
    if (!user?.skills) return;
    const joined = Array.isArray(user.skills) ? user.skills.join(", ") : "";
    setForm((prev) => ({ ...prev, skills: joined }));
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      {/* LEFT PANEL */}
      <div className="lg:col-span-4 space-y-5">
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
          <h1 className="text-2xl font-bold">✨ AI Profile Summary</h1>
          <p className="text-sm text-white/60 mt-2">
            Generate a LinkedIn-style About section using your profile details.
          </p>
        </div>

        <div className="rounded-3xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-6 shadow-sm">
          <h3 className="font-semibold text-[var(--accent)]">🎯 Tip</h3>
          <p className="text-sm text-white/70 mt-2">
            The more skills + projects you add, the stronger your summary will
            be.
          </p>
        </div>

        {/* Tone */}
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
          <h3 className="font-semibold">Tone</h3>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <ToneButton
              label="Professional"
              active={tone === "Professional"}
              onClick={() => setTone("Professional")}
            />
            <ToneButton
              label="Technical"
              active={tone === "Technical"}
              onClick={() => setTone("Technical")}
            />
            <ToneButton
              label="Friendly"
              active={tone === "Friendly"}
              onClick={() => setTone("Friendly")}
            />
          </div>
        </div>

        {error && (
          <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-300">
            {error}
          </div>
        )}
      </div>

      {/* FORM + OUTPUT */}
      <div className="lg:col-span-8 space-y-5">
        {/* FORM */}
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Your Details</h2>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Eg: Dhruv Dash"
            />

            <Input
              label="University"
              name="university"
              value={form.university}
              onChange={handleChange}
              placeholder="Eg: Sri Sri University"
            />

            <Input
              label="Major / Branch"
              name="major"
              value={form.major}
              onChange={handleChange}
              placeholder="Eg: BTech AIML"
            />

            <Input
              label="Year / Semester"
              name="year"
              value={form.year}
              onChange={handleChange}
              placeholder="Eg: 2nd Year / Sem 4"
            />

            <div>
              <label className="text-sm font-medium text-white/80">
                Skills (comma separated)
              </label>
              <textarea
                name="skills"
                value={form.skills}
                onChange={handleChange}
                rows={2}
                placeholder="Eg: Python, React, Machine Learning"
                className="w-full mt-2 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-sm resize-none
                focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)]"
              />

              {user?.skills?.length > 0 && (
                <button
                  type="button"
                  onClick={handleUseProfileSkills}
                  className="text-xs mt-2 text-[var(--accent)] font-semibold hover:underline"
                >
                  Use skills from Profile
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 space-y-4">
            <TextArea
              label="Projects"
              name="projects"
              value={form.projects}
              onChange={handleChange}
              placeholder="Eg: Built UniConnect using Next.js + Tailwind + Firebase"
            />

            <TextArea
              label="Achievements"
              name="achievements"
              value={form.achievements}
              onChange={handleChange}
              placeholder="Eg: Won hackathon, certifications, etc."
            />

            <TextArea
              label="Interests"
              name="interests"
              value={form.interests}
              onChange={handleChange}
              placeholder="Eg: AI, startups, product building, open-source"
            />
          </div>

          <div className="mt-6 flex gap-3">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleGenerate}
              disabled={loading}
              className="px-6 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold disabled:opacity-60"
            >
              {loading ? "Generating..." : "Generate Summary"}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setSummary("")}
              className="px-6 py-3 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold"
            >
              Clear
            </motion.button>
          </div>
        </div>

        {/* OUTPUT */}
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Generated Summary</h2>

            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleCopy}
                disabled={!summary}
                className="px-4 py-2 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold text-sm disabled:opacity-50"
              >
                {copied ? "Copied ✅" : "Copy"}
              </motion.button>
            </div>
          </div>

          {!summary ? (
            <p className="text-sm text-white/60 mt-4">
              Your AI-generated summary will appear here.
            </p>
          ) : (
            <div className="mt-4 text-sm text-white/85 leading-relaxed prose prose-invert max-w-none">
              <ReactMarkdown>{summary}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* --------------------------
   Small Components
-------------------------- */

function Input({ label, ...props }) {
  return (
    <div>
      <label className="text-sm font-medium text-white/80">{label}</label>
      <input
        {...props}
        className="w-full mt-2 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-sm
        focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)]"
      />
    </div>
  );
}

function TextArea({ label, ...props }) {
  return (
    <div>
      <label className="text-sm font-medium text-white/80">{label}</label>
      <textarea
        {...props}
        rows={3}
        className="w-full mt-2 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-sm resize-none
        focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)]"
      />
    </div>
  );
}

function ToneButton({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 rounded-2xl border text-sm font-semibold transition
      ${
        active
          ? "bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent)]"
          : "bg-white/5 border-white/10 text-white/70 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
      }`}
    >
      {label}
    </button>
  );
}
