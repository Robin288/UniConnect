"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getUser, updateUser } from "../lib/auth";
import { uploadToCloudinary } from "../lib/cloudinary";

export default function ProfilePage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  // Profile image
  const [profilePic, setProfilePic] = useState("");
  const [uploadingPic, setUploadingPic] = useState(false);

  // Skills chips
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState([]);

  // Projects (title + link)
  const [projects, setProjects] = useState([]);
  const [projectForm, setProjectForm] = useState({ title: "", link: "" });

  const [form, setForm] = useState({
    fullName: "",
    university: "",
    major: "",
    bio: "",
  });

  // ✅ Load user once
  useEffect(() => {
    async function init() {
      try {
        const u = await getUser();

        if (!u) {
          router.replace("/login");
          return;
        }

        setUser(u);

        setForm({
          fullName: u.fullName || "",
          university: u.university || "",
          major: u.major || "",
          bio: u.bio || "",
        });

        setProfilePic(u.profilePic || "");

        setSkills(Array.isArray(u.skills) ? u.skills : []);

        // projects stored as array of objects [{title, link}]
        setProjects(Array.isArray(u.projects) ? u.projects : []);

        setLoading(false);
      } catch (err) {
        console.error("Profile load error:", err);
        setError("Failed to load profile. Please refresh.");
        setLoading(false);
      }
    }

    init();
  }, [router]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // ---------------------------
  // Skills chips
  // ---------------------------
  function addSkill() {
    const sk = skillInput.trim();
    if (!sk) return;

    if (skills.map((s) => s.toLowerCase()).includes(sk.toLowerCase())) {
      setSkillInput("");
      return;
    }

    setSkills([...skills, sk]);
    setSkillInput("");
  }

  function removeSkill(skill) {
    setSkills(skills.filter((s) => s !== skill));
  }

  // ---------------------------
  // Projects
  // ---------------------------
  function addProject() {
    const title = projectForm.title.trim();
    const link = projectForm.link.trim();

    if (!title) return;

    const obj = {
      title,
      link: link || "",
    };

    setProjects([obj, ...projects]);
    setProjectForm({ title: "", link: "" });
  }

  function removeProject(idx) {
    setProjects(projects.filter((_, i) => i !== idx));
  }

  // ---------------------------
  // Profile picture upload
  // ---------------------------
  async function handleProfilePicUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    // basic validation
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image too large. Max 2MB.");
      return;
    }

    try {
      setUploadingPic(true);
      const url = await uploadToCloudinary(file);
      setProfilePic(url);
    } catch (err) {
      alert(err?.message || "Upload failed");
    } finally {
      setUploadingPic(false);
    }
  }

  // ---------------------------
  // Save profile
  // ---------------------------
  async function handleSave() {
    setError("");

    if (!user?.email) return;

    try {
      setSaving(true);

      const payload = {
        fullName: form.fullName.trim(),
        university: form.university.trim(),
        major: form.major.trim(),
        bio: form.bio.trim(),
        profilePic: profilePic || "",
        skills,
        projects,
      };

      await updateUser(user.email, payload);

      alert("Profile updated!");
      router.refresh();
    } catch (err) {
      console.error("Profile save error:", err);
      setError(err?.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
        <p className="text-white/70 text-sm">Loading profile...</p>
      </div>
    );
  }

  if (!user) return null;

  const avatarLetter = form.fullName?.trim()?.[0]?.toUpperCase() || "U";

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      {/* LEFT: FORM */}
      <div className="lg:col-span-8 space-y-6">
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
          <h1 className="text-2xl font-bold">Your Profile</h1>
          <p className="text-sm text-white/60 mt-2">
            Update your details, skills and projects.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm space-y-5">
          {/* Profile picture upload */}
          <div>
            <p className="text-sm font-medium text-white/80">
              Profile Picture
            </p>

            <div className="mt-3 flex items-center gap-4">
              <div className="w-16 h-16 rounded-3xl overflow-hidden border border-white/10 bg-white/5 flex items-center justify-center">
                {profilePic ? (
                  <img
                    src={profilePic}
                    alt="profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-bold text-[var(--accent)]">
                    {avatarLetter}
                  </span>
                )}
              </div>

              <div className="space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePicUpload}
                  disabled={uploadingPic}
                  className="text-sm"
                />

                <p className="text-xs text-white/50">
                  Max 2MB • JPG/PNG/WebP
                </p>

                {uploadingPic && (
                  <p className="text-xs text-[var(--accent)]">
                    Uploading...
                  </p>
                )}
              </div>
            </div>
          </div>

          <Input
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="University"
              name="university"
              value={form.university}
              onChange={handleChange}
            />
            <Input
              label="Major"
              name="major"
              value={form.major}
              onChange={handleChange}
            />
          </div>

          <TextArea
            label="Bio"
            name="bio"
            value={form.bio}
            onChange={handleChange}
            rows={4}
          />

          {/* Skills as chips */}
          <div>
            <label className="text-sm font-medium text-white/80">
              Skills
            </label>

            <div className="mt-3 flex gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Type a skill and press Add"
                className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-sm
                focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)]"
              />

              <button
                type="button"
                onClick={addSkill}
                className="px-5 py-3 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold text-sm"
              >
                Add
              </button>
            </div>

            {skills.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {skills.map((sk) => (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => removeSkill(sk)}
                    className="px-3 py-2 rounded-full text-sm bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent)] font-semibold hover:opacity-80"
                    title="Click to remove"
                  >
                    {sk} ✕
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Projects title + link */}
          <div>
            <label className="text-sm font-medium text-white/80">
              Projects
            </label>

            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                value={projectForm.title}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, title: e.target.value })
                }
                placeholder="Project title"
                className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-sm
                focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)]"
              />

              <input
                value={projectForm.link}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, link: e.target.value })
                }
                placeholder="Project link (optional)"
                className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-sm
                focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)]"
              />
            </div>

            <button
              type="button"
              onClick={addProject}
              className="mt-3 px-5 py-3 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold text-sm"
            >
              Add Project
            </button>

            {projects.length > 0 && (
              <div className="mt-4 space-y-3">
                {projects.map((p, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{p.title}</p>
                      {p.link ? (
                        <a
                          href={p.link}
                          target="_blank"
                          className="text-xs text-[var(--accent)] hover:underline break-all"
                        >
                          {p.link}
                        </a>
                      ) : (
                        <p className="text-xs text-white/40">
                          No link provided
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeProject(idx)}
                      className="shrink-0 px-3 py-2 rounded-2xl border border-white/10 hover:border-red-500/40 hover:bg-red-500/10 text-sm font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/20 px-4 py-3 rounded-2xl">
              {error}
            </p>
          )}

          <button
            disabled={saving || uploadingPic}
            onClick={handleSave}
            className="w-full px-6 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </div>

      {/* RIGHT: PREVIEW PANEL */}
      <div className="lg:col-span-4 space-y-6">
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
          <h2 className="text-lg font-bold">Profile Preview</h2>
          <p className="text-sm text-white/60 mt-2">
            This is how others will see you.
          </p>

          <div className="mt-6 flex items-center gap-3">
            <div className="w-14 h-14 rounded-3xl overflow-hidden border border-white/10 bg-white/5 flex items-center justify-center">
              {profilePic ? (
                <img
                  src={profilePic}
                  alt="preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xl font-bold text-[var(--accent)]">
                  {avatarLetter}
                </span>
              )}
            </div>

            <div className="min-w-0">
              <p className="font-semibold truncate">
                {form.fullName || "Your Name"}
              </p>
              <p className="text-xs text-white/50 truncate">
                {form.university || "University"}
              </p>
              <p className="text-xs text-white/50 truncate">
                {form.major || "Major"}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-white/70 leading-relaxed whitespace-pre-line">
            {form.bio || "Your bio will appear here..."}
          </p>

          <div className="mt-5">
            <p className="text-sm font-semibold text-white/80">Skills</p>

            <div className="mt-3 flex flex-wrap gap-2">
              {skills.length === 0 ? (
                <p className="text-xs text-white/40">
                  Add skills to show them here.
                </p>
              ) : (
                skills.slice(0, 10).map((sk) => (
                  <span
                    key={sk}
                    className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-white/75"
                  >
                    {sk}
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-sm font-semibold text-white/80">Projects</p>

            <div className="mt-3 space-y-2">
              {projects.length === 0 ? (
                <p className="text-xs text-white/40">
                  Add projects to show them here.
                </p>
              ) : (
                projects.slice(0, 5).map((p, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                  >
                    <p className="font-semibold text-sm">{p.title}</p>
                    {p.link && (
                      <a
                        href={p.link}
                        target="_blank"
                        className="text-xs text-[var(--accent)] hover:underline break-all"
                      >
                        {p.link}
                      </a>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
          <p className="text-sm text-white/60">
            Tip: Add GitHub links, portfolio links, and real projects — it makes
            your profile look 10x more professional.
          </p>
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
        className="w-full mt-2 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-sm resize-none
        focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)]"
      />
    </div>
  );
}
