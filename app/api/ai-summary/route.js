import { NextResponse } from "next/server";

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
`.trim();

    const apiKey = process.env.MISTRAL_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "MISTRAL_API_KEY is missing in environment variables." },
        { status: 500 }
      );
    }

    // ✅ Call Mistral (server-side)
    const mistralRes = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "mistral-small-latest",
        messages: [
          {
            role: "system",
            content:
              "You write clean, truthful LinkedIn summaries for university students.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
      }),
    });

    const data = await mistralRes.json();

    if (!mistralRes.ok) {
      return NextResponse.json(
        { error: "Mistral error", details: data },
        { status: 500 }
      );
    }

    const summary = (data?.choices?.[0]?.message?.content || "").trim();

    return NextResponse.json({ summary });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Server error" },
      { status: 500 }
    );
  }
}
