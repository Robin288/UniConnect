"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { signupAccount, listenToAuth } from "../lib/auth";

export default function SignupPage() {
  const router = useRouter();

  const [mounted, setMounted] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    university: "",
    major: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => setMounted(true), []);

  // If already logged in, go to /home
  useEffect(() => {
    if (!mounted) return;

    const unsub = listenToAuth((u) => {
      if (u) router.push("/home");
    });

    return () => unsub();
  }, [mounted, router]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSignup(e) {
    e.preventDefault();
    setError("");

    if (!form.fullName.trim()) return setError("Full name is required.");
    if (!form.email.trim()) return setError("Email is required.");
    if (!form.password.trim()) return setError("Password is required.");

    if (form.password.length < 6) {
      return setError("Password must be at least 6 characters.");
    }

    try {
      setLoading(true);

      const res = await signupAccount({
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        university: form.university,
        major: form.major,
      });

      // ✅ IMPORTANT FIX
      if (!res?.ok) {
        setError(res?.error || "Signup failed. Try again.");
        return;
      }

      router.push("/home");
    } catch (err) {
      setError(err?.message || "Signup failed. Try again.");
    } finally {
      setLoading(false);
    }
  }

  if (!mounted) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="max-w-xl mx-auto space-y-6"
    >
      <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
        <h1 className="text-2xl font-bold">Create your UniConnect account</h1>
        <p className="text-sm text-white/60 mt-2">
          Start networking with students and build your profile.
        </p>
      </div>

      <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
        <form onSubmit={handleSignup} className="space-y-4">
          <Input
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            placeholder="Eg: Dhruv Dash"
          />

          <Input
            label="Email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Eg: dhruv@gmail.com"
            type="email"
          />

          <Input
            label="Password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Minimum 6 characters"
            type="password"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

          {error && (
            <p className="text-sm text-red-300 bg-red-500/10 border border-red-500/20 px-4 py-3 rounded-2xl">
              {error}
            </p>
          )}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            className="w-full px-6 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </motion.button>

          <p className="text-sm text-white/60 text-center pt-2">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-[var(--accent)] font-semibold hover:underline"
            >
              Login
            </Link>
          </p>
        </form>
      </div>
    </motion.div>
  );
}

/* --------------------------
   Small Component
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
