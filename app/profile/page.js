"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser, updateUser } from "../lib/auth";

export default function ProfilePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);

  const [user, setUser] = useState(null);

  const [form, setForm] = useState({
    fullName: "",
    university: "",
    major: "",
  });

  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");

  const [savedMsg, setSavedMsg] = useState("");
  const [saving, setSaving] = useState(false);

  // ✅ Protect + load user (ASYNC)
useEffect(() => {
  async function init() {
    const u = await getUser();
    if (!u) {
      router.push("/login");
      return;
    }

    setUser(u);

    setForm({
      fullName: u.fullName || "",
      university: u.university || "",
      major: u.major || "",
    });

    setSkills(u.skills || []);
  }

  init();
}, [router]);


  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function addSkill() {
    const s = skillInput.trim();
    if (!s) return;

    // avoid duplicates
    if (skills.map((x) => x.toLowerCase()).includes(s.toLowerCase())) {
      setSkillInput("");
      return;
    }

    setSkills((prev) => [...prev, s]);
    setSkillInput("");
  }

  function removeSkill(skillToRemove) {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  }

  function handleSkillKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      addSkill();
    }
  }

  // ✅ Save to Firestore (ASYNC)
  async function handleSave() {
    setSaving(true);
    setSavedMsg("");

    const updated = await updateUser({
      fullName: form.fullName.trim(),
      university: form.university.trim(),
      major: form.major.trim(),
      skills,
    });

    if (updated) {
      setUser(updated);
      setSavedMsg("Profile saved ✅");
    } else {
      setSavedMsg("Could not save profile ❌");
    }

    setTimeout(() => setSavedMsg(""), 2000);
    setSaving(false);
  }

  // Loading state
  if (loading) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
        <p className="text-white/70 text-sm">Loading profile...</p>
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
      {/* LEFT CARD */}
      <div className="lg:col-span-4 space-y-5">
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
          <h1 className="text-2xl font-bold">👤 My Profile</h1>
          <p className="text-sm text-white/60 mt-2">
            Update your profile details and skills. UniConnect AI tools will use
            this data.
          </p>
        </div>

        <div className="rounded-3xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-6 shadow-sm">
          <h3 className="font-semibold text-[var(--accent)]">✨ Tip</h3>
          <p className="text-sm text-white/70 mt-2">
            Add skills like <b>Python</b>, <b>React</b>,{" "}
            <b>Machine Learning</b>, <b>UI/UX</b> to make your AI Summary
            stronger.
          </p>
        </div>
      </div>

      {/* MAIN FORM */}
      <div className="lg:col-span-8 space-y-5">
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Basic Info</h2>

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
          </div>
        </div>

        {/* SKILLS */}
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Skills</h2>
          <p className="text-sm text-white/60 mt-2">
            Add your skills to improve discovery + AI profile summary.
          </p>

          <div className="mt-4 flex gap-3">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleSkillKeyDown}
              placeholder="Eg: Python"
              className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-sm
              focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)]"
            />

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={addSkill}
              className="px-5 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold"
            >
              Add
            </motion.button>
          </div>

          {skills.length === 0 ? (
            <p className="text-sm text-white/50 mt-4">No skills added yet.</p>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              {skills.map((s) => (
                <SkillChip key={s} text={s} onRemove={() => removeSkill(s)} />
              ))}
            </div>
          )}
        </div>

        {/* SAVE */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-white/60">{savedMsg}</p>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Profile"}
          </motion.button>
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

function SkillChip({ text, onRemove }) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-white/80">
      <span>{text}</span>

      <button
        onClick={onRemove}
        className="text-white/50 hover:text-red-400 font-bold"
        title="Remove"
      >
        ×
      </button>
    </div>
  );
}
