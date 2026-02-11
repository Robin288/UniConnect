import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const messages = body.messages;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    // Convert chat history into a single prompt
    const chatHistory = messages
      .map((m) => {
        if (m.role === "user") return `Student: ${m.text}`;
        return `CareerBot: ${m.text}`;
      })
      .join("\n");

    const prompt = `
You are a career and study guidance assistant for university students.

RULES:
- Be clear, practical, and structured.
- Keep answers under 12 lines.
- Use short numbered steps when giving a roadmap.
- Use emojis.
- If the question is broad, ask exactly 1 follow-up question at the end.
- Also give bulleted points if relevant.
- Make the bullted points concise and impactful.
- Always ask if the student wants more details or a roadmap at the end of your response.
- Make the reply student-friendly and encouraging.
- Reply in a structured format with clear sections if needed.
- Do NOT mention "UniConnect" in your replies.
- Always leave the conversation open for more questions.
- When completing a point, start the next point with a new line.
Conversation so far:
${chatHistory}

Now respond as CareerBot:
`;

    const ollamaRes = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "mistral",
        prompt,
        stream: false,
        options: {
          temperature: 0.7,
        },
      }),
    });

    if (!ollamaRes.ok) {
      const errText = await ollamaRes.text();
      return NextResponse.json(
        { error: "Ollama request failed", details: errText },
        { status: 500 }
      );
    }

    const data = await ollamaRes.json();
    const reply = (data.response || "").trim();

    return NextResponse.json({ reply });
  } catch (error) {
    return NextResponse.json(
      { error: "Career bot failed", details: error.message },
      { status: 500 }
    );
  }
}
