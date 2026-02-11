import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const messages = body?.messages;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.MISTRAL_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "MISTRAL_API_KEY is missing in environment variables." },
        { status: 500 }
      );
    }

    // Accept both formats: {text} or {content}
    const safeMessages = messages.map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: (m.content || m.text || "").toString(),
    }));

    const systemPrompt = `
You are a career and study guidance assistant for university students.

RULES:
- Be clear, practical, and structured.
- Keep answers under 12 lines.
- Use short numbered steps when giving a roadmap.
- Use emojis.
- If the question is broad, ask exactly 1 follow-up question at the end.
- Also give bulleted points if relevant.
- Make the bullet points concise and impactful.
- Always ask if the student wants more details or a roadmap at the end of your response.
- Make the reply student-friendly and encouraging.
- Reply in a structured format with clear sections if needed.
- Do NOT mention "UniConnect" in your replies.
- Always leave the conversation open for more questions.
- When completing a point, start the next point with a new line.
`.trim();

    const mistralRes = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "mistral-small-latest",
        messages: [{ role: "system", content: systemPrompt }, ...safeMessages],
        temperature: 0.7,
      }),
    });

    const data = await mistralRes.json();

    if (!mistralRes.ok) {
      return NextResponse.json(
        { error: "Mistral request failed", details: data },
        { status: 500 }
      );
    }

    const reply = (data?.choices?.[0]?.message?.content || "").trim();

    return NextResponse.json({ reply });
  } catch (error) {
    return NextResponse.json(
      { error: "Career bot failed", details: error?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
