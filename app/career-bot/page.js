"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";

export default function CareerBotPage() {
  const starter = [
    {
      role: "bot",
      text: "Hey 👋 I’m UniConnect CareerBot. Tell me your branch + your goal (internship, placement, higher studies, etc.).",
    },
  ];

  const [messages, setMessages] = useState(starter);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function clearChat() {
    setMessages(starter);
    setError("");
    setInput("");
  }

  async function callCareerBot(updatedMessages) {
    const res = await fetch("/api/career-bot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: updatedMessages }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error || "CareerBot failed");
    }

    return data.reply;
  }

  async function handleSend() {
    if (!input.trim() || loading) return;

    setError("");

    const userText = input.trim();
    setInput("");

    const updatedMessages = [...messages, { role: "user", text: userText }];
    setMessages(updatedMessages);

    setLoading(true);

    try {
      const reply = await callCareerBot(updatedMessages);
      setMessages((prev) => [...prev, { role: "bot", text: reply }]);
    } catch (err) {
      setError(err.message || "Could not connect to AI server.");
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  async function sendQuickPrompt(text) {
    if (loading) return;

    setError("");
    setInput("");

    const updatedMessages = [...messages, { role: "user", text }];
    setMessages(updatedMessages);

    setLoading(true);

    try {
      const reply = await callCareerBot(updatedMessages);
      setMessages((prev) => [...prev, { role: "bot", text: reply }]);
    } catch (err) {
      setError(err.message || "Could not connect to AI server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      {/* LEFT INFO PANEL */}
      <div className="lg:col-span-4 space-y-5">
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
          <h1 className="text-2xl font-bold">🤖 Career Guidance Bot</h1>
          <p className="text-sm text-white/60 mt-2">
            Ask anything about careers, study roadmap, skills, internships, and
            project ideas.
          </p>
        </div>

        <div className="rounded-3xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-6 shadow-sm">
          <h3 className="font-semibold text-[var(--accent)]">
            🔥 What you can ask
          </h3>

          <div className="mt-4 space-y-3 text-sm text-white/80">
            <p className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10">
              “I’m in 2nd year AIML, what should I learn?”
            </p>
            <p className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10">
              “How do I get internships in Data Science?”
            </p>
            <p className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10">
              “Give me a roadmap for UI/UX + Product Design”
            </p>
          </div>
        </div>

        {/* Quick Prompts */}
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
          <h3 className="font-semibold">⚡ Quick Prompts</h3>
          <p className="text-sm text-white/60 mt-2">
            Click one to instantly ask CareerBot.
          </p>

          <div className="mt-4 space-y-3">
            <QuickPromptButton
              text="Give me a 4-week roadmap for AI/ML internships."
              onClick={sendQuickPrompt}
            />
            <QuickPromptButton
              text="Suggest 5 strong project ideas for placements."
              onClick={sendQuickPrompt}
            />
            <QuickPromptButton
              text="What skills should I learn for full-stack web development?"
              onClick={sendQuickPrompt}
            />
            <QuickPromptButton
              text="How do I build a strong resume and GitHub profile as a student?"
              onClick={sendQuickPrompt}
            />
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[var(--card)] p-6 shadow-sm">
          <h3 className="font-semibold">✨ UniConnect Tip</h3>
          <p className="text-sm text-white/60 mt-2">
            CareerBot remembers your conversation now — ask follow-up questions
            naturally.
          </p>
        </div>

        {/* Clear Chat */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={clearChat}
          className="w-full px-4 py-3 rounded-2xl border border-white/10 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] font-semibold"
        >
          Clear Chat
        </motion.button>

        {error && (
          <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-300">
            {error}
          </div>
        )}
      </div>

      {/* CHAT PANEL */}
      <div className="lg:col-span-8">
        <div className="rounded-3xl border border-white/10 bg-[var(--card)] shadow-sm overflow-hidden flex flex-col h-[72vh]">
          {/* Chat Header */}
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <div>
              <p className="font-semibold">UniConnect CareerBot</p>
              <p className="text-xs text-white/60">
                Powered by Local AI (Ollama • mistral)
              </p>
            </div>

            <span className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10">
              Online
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-5 space-y-4">
            {messages.map((m, idx) => (
              <MessageBubble key={idx} role={m.role} text={m.text} />
            ))}

            {loading && <TypingBubble />}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="border-t border-white/10 p-4">
            <div className="flex gap-3 items-end">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder="Ask your career question..."
                className="flex-1 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-sm resize-none
                focus:border-[var(--accent-border)] focus:ring-2 focus:ring-[var(--accent-soft)]"
              />

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleSend}
                disabled={loading}
                className="px-5 py-3 rounded-2xl bg-[var(--accent)] text-black font-semibold disabled:opacity-60"
              >
                Send
              </motion.button>
            </div>

            <p className="text-xs text-white/40 mt-3">
              Press Enter to send • Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* --------------------------
   UI Components
-------------------------- */

function MessageBubble({ role, text }) {
  const isUser = role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-relaxed border shadow-sm whitespace-pre-line
        ${
          isUser
            ? "bg-[var(--accent)] text-black border-[rgba(0,0,0,0.2)]"
            : "bg-white/5 text-white/85 border-white/10"
        }`}
      >
        {/* Markdown rendering */}
        <ReactMarkdown
          components={{
            strong: ({ node, ...props }) => (
              <strong className="font-bold text-white" {...props} />
            ),
            ul: ({ node, ...props }) => (
              <ul className="list-disc pl-5 mt-2 space-y-1" {...props} />
            ),
            ol: ({ node, ...props }) => (
              <ol className="list-decimal pl-5 mt-2 space-y-1" {...props} />
            ),
            li: ({ node, ...props }) => <li className="mt-1" {...props} />,
            p: ({ node, ...props }) => (
              <p className="text-white/85 leading-relaxed" {...props} />
            ),
          }}
        >
          {text}
        </ReactMarkdown>
      </div>
    </motion.div>
  );
}

function TypingBubble() {
  return (
    <div className="flex justify-start">
      <div className="bg-white/5 border border-white/10 rounded-3xl px-4 py-3 text-sm text-white/70">
        <motion.span
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          CareerBot is typing...
        </motion.span>
      </div>
    </div>
  );
}

function QuickPromptButton({ text, onClick }) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onClick(text)}
      className="w-full text-left px-4 py-3 rounded-2xl bg-white/5 border border-white/10
      hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] transition text-sm text-white/85"
    >
      {text}
    </motion.button>
  );
}
