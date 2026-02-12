"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function LogoutButton() {
  const router = useRouter();

  function handleLogout() {
    // Temporary logout for MVP demo
    router.replace("/login");
  }

  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={handleLogout}
      className="px-4 py-2 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] text-sm font-semibold"
    >
      Logout
    </motion.button>
  );
}
