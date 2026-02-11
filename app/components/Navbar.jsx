"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

import { getUser, logoutUser } from "../lib/auth";
import { getUnreadCount as getUnreadNotifications } from "../lib/notifications";
import { getUnreadMessageCount } from "../lib/messages";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState("");

  // 🔔 Notifications + 💬 Messages
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);

  // Fix hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load user after mount + whenever route changes
  useEffect(() => {
    if (!mounted) return;

    async function loadUser() {
      const u = await getUser();
      setUser(u);
    }

    loadUser();
  }, [mounted, pathname]);

  async function refreshBadges() {
    const u = await getUser();

    if (!u?.email) {
      setUnreadNotifications(0);
      setUnreadMessages(0);
      return;
    }

    // 🔔 Notifications
    const n = await getUnreadNotifications(u.email);
    setUnreadNotifications(n);

    // 💬 Messages
    const m = await getUnreadMessageCount(u.email);
    setUnreadMessages(m);
  }

  // Refresh when route changes
  useEffect(() => {
    if (!mounted) return;
    refreshBadges();
  }, [mounted, pathname]);

  // Auto refresh every 2s
  useEffect(() => {
    if (!mounted) return;

    const t = setInterval(() => {
      refreshBadges();
    }, 2000);

    return () => clearInterval(t);
  }, [mounted]);

  // Hide navbar on login/signup
  if (!mounted) return null;
  if (pathname === "/login" || pathname === "/signup") return null;

  function isActive(path) {
    return pathname === path;
  }

  async function handleLogout() {
    await logoutUser();
    router.push("/login");
  }

  function handleSearch(e) {
    e.preventDefault();
    if (!search.trim()) return;

    router.push("/dashboard");

    setTimeout(() => {
      alert(`Search feature coming soon.\nYou searched: "${search}"`);
    }, 150);

    setSearch("");
  }

  const avatarLetter = user?.fullName?.trim()?.[0]?.toUpperCase() || "U";

  return (
    <div className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0f14]/80 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* LOGO */}
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center">
            <span className="text-[var(--accent)] font-bold text-lg">U</span>
          </div>
          <div className="leading-tight">
            <p className="font-bold text-base">UniConnect</p>
            <p className="text-xs text-white/50">Student Networking</p>
          </div>
        </Link>

        {/* SEARCH (DESKTOP) */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-md"
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students, skills, projects..."
            className="w-full px-4 py-2 rounded-2xl bg-white/5 border border-white/10 outline-none
            focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)] text-sm"
          />
        </form>

        {/* NAV LINKS (DESKTOP) */}
        <div className="hidden md:flex items-center gap-2">
          <NavLink href="/home" label="Home" active={isActive("/home")} />

          <NavLink
            href="/dashboard"
            label="Dashboard"
            active={isActive("/dashboard")}
          />

          <NavLink
            href="/connections"
            label="Connections"
            active={isActive("/connections")}
          />

          {/* 💬 Messages */}
          <BadgeLink
            href="/messages"
            label="Messages"
            active={isActive("/messages")}
            count={unreadMessages}
          />

          {/* 🔔 Notifications */}
          <BadgeLink
            href="/notifications"
            label="Notifications"
            active={isActive("/notifications")}
            count={unreadNotifications}
          />

          <NavLink
            href="/profile"
            label="Profile"
            active={isActive("/profile")}
          />

          <NavLink
            href="/ai-summary"
            label="AI Summary"
            active={isActive("/ai-summary")}
          />

          <NavLink
            href="/career-bot"
            label="Career Bot"
            active={isActive("/career-bot")}
          />
        </div>

        {/* RIGHT SIDE */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              {/* User Badge */}
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/5 border border-white/10">
                <div className="w-8 h-8 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent-border)] flex items-center justify-center">
                  <span className="text-[var(--accent)] font-bold text-sm">
                    {avatarLetter}
                  </span>
                </div>

                <div className="leading-tight">
                  <p className="text-sm font-semibold">{user.fullName}</p>
                  <p className="text-[11px] text-white/50">
                    {user.major || "Student"}
                  </p>
                </div>
              </div>

              {/* Logout */}
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleLogout}
                className="px-4 py-2 rounded-2xl bg-[var(--accent)] text-black font-semibold text-sm hover:opacity-90"
              >
                Logout
              </motion.button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-4 py-2 rounded-2xl bg-white/5 border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] transition text-sm font-semibold"
              >
                Login
              </Link>

              <Link
                href="/signup"
                className="px-4 py-2 rounded-2xl bg-[var(--accent)] text-black font-semibold text-sm hover:opacity-90"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* MOBILE NAV + SEARCH */}
      <div className="md:hidden px-4 pb-4 space-y-3">
        <div className="grid grid-cols-2 gap-2">
          <NavLink href="/home" label="Home" active={isActive("/home")} />

          <NavLink
            href="/dashboard"
            label="Dashboard"
            active={isActive("/dashboard")}
          />

          <NavLink
            href="/connections"
            label="Connections"
            active={isActive("/connections")}
          />

          {/* 💬 Messages */}
          <BadgeLink
            href="/messages"
            label="Messages"
            active={isActive("/messages")}
            count={unreadMessages}
          />

          {/* 🔔 Notifications */}
          <BadgeLink
            href="/notifications"
            label="Notifications"
            active={isActive("/notifications")}
            count={unreadNotifications}
          />

          <NavLink
            href="/profile"
            label="Profile"
            active={isActive("/profile")}
          />

          <NavLink
            href="/ai-summary"
            label="AI Summary"
            active={isActive("/ai-summary")}
          />

          <NavLink
            href="/career-bot"
            label="Career Bot"
            active={isActive("/career-bot")}
          />
        </div>

        <form onSubmit={handleSearch}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search students, skills, projects..."
            className="w-full px-4 py-2 rounded-2xl bg-white/5 border border-white/10 outline-none
            focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)] text-sm"
          />
        </form>
      </div>
    </div>
  );
}

/* ---------------------------
   Components
--------------------------- */

function NavLink({ href, label, active }) {
  return (
    <Link
      href={href}
      className={`px-4 py-2 rounded-2xl border text-sm font-semibold transition text-center
      ${
        active
          ? "bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent)]"
          : "bg-transparent border-transparent text-white/70 hover:bg-white/5 hover:border-white/10"
      }`}
    >
      {label}
    </Link>
  );
}

function BadgeLink({ href, label, active, count }) {
  return (
    <Link
      href={href}
      className={`relative px-4 py-2 rounded-2xl border text-sm font-semibold transition text-center
      ${
        active
          ? "bg-[var(--accent-soft)] border-[var(--accent-border)] text-[var(--accent)]"
          : "bg-transparent border-transparent text-white/70 hover:bg-white/5 hover:border-white/10"
      }`}
    >
      {label}

      {count > 0 && (
        <span
          className="absolute -top-2 -right-2 min-w-[22px] h-[22px] px-2 rounded-full
          flex items-center justify-center text-xs font-bold
          bg-red-500 text-white border border-red-500/40"
        >
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
