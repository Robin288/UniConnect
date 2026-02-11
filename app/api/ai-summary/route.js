import { NextResponse } from "next/server";

/*
  POST /api/ai-summary
  Body: {
    fullName, university, major, year,
    skills, projects, achievements, interests,
    tone
  }

  This route calls Ollama locally.
*/

export async function POST(req) {
  try {
    const body = await req.json();

    const {
      fullName = "",
      university = "",
      major = "",
      year = "",
      skills = "",
      projects = "",
      achievements = "",
      interests = "",
      tone = "professional",
    } = body || {};

    if (!fullName.trim()) {
      return NextResponse.json(
        { error: "Full name is required." },
        { status: 400 }
      );
    }

    const prompt = `
Write a LinkedIn-style "About" summary for a university student.

Tone: ${tone}

Details:
Name: ${fullName}
University: ${university}
Major: ${major}
Year/Semester: ${year}
Skills: ${skills}
Projects: ${projects}
Achievements: ${achievements}
Interests: ${interests}

Rules:
- Keep it 5-7 lines
- Make it clean and professional
- Do NOT add fake achievements
- Use bullet points only if needed
- Output only the summary text
`;

    // ✅ Call Ollama
    const ollamaRes = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama3",
        prompt,
        stream: false,
      }),
    });

    const raw = await ollamaRes.text();

    if (!ollamaRes.ok) {
      return NextResponse.json(
        { error: "Ollama error: " + raw },
        { status: 500 }
      );
    }

    let data = {};
    try {
      data = raw ? JSON.parse(raw) : {};
    } catch {
      data = {};
    }

    const summary = (data.response || "").trim();

    return NextResponse.json({ summary });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Server error" },
      { status: 500 }
    );
  }
}
