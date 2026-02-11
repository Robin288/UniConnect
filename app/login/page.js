"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { loginAccount, listenToAuth } from "../lib/auth";

export default function LoginPage() {
  const router = useRouter();

  const [mounted, setMounted] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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

  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    if (!email.trim()) return setError("Email is required.");
    if (!password.trim()) return setError("Password is required.");

    try {
      setLoading(true);

      const res = await loginAccount(email, password);

      // ✅ IMPORTANT FIX
      if (!res?.ok) {
        setError(res?.error || "Login failed. Try again.");
        return;
      }

      router.push("/home");
    } catch (err) {
      setError(err?.message || "Login failed. Try again.");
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
        <h1 className="text-2xl font-bold">Login to UniConnect</h1>
        <p className="text-sm text-white/60 mt-2">
          Welcome back. Continue networking with students.
        </p>
      </div>

      <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-8 shadow-sm">
        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            label="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Eg: dhruv@gmail.com"
            type="email"
          />

          <Input
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            type="password"
          />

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
            {loading ? "Logging in..." : "Login"}
          </motion.button>

          <p className="text-sm text-white/60 text-center pt-2">
            Don’t have an account?{" "}
            <Link
              href="/signup"
              className="text-[var(--accent)] font-semibold hover:underline"
            >
              Sign up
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
