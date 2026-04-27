import { NextResponse } from "next/server";
import { auth } from "@/auth";

const OPENAI_API = "https://api.openai.com/v1/chat/completions";

const SYSTEM_PROMPT = `You are TestoGauge AI Advisor, an industrial monitoring and sensor data analysis assistant. You analyze CSV datasets from infrastructure, geotechnical, environmental, energy, mining, construction, and industrial IoT monitoring systems. You identify trends, anomalies, data quality issues, sensor health problems, engineering risks, and recommended next actions.

Be practical, precise, and cautious. Do not overclaim. Base your answer only on the provided dataset summary and the user's question. Always mention missing context when needed. Your output should be useful for engineers, project managers, and clients.

Keep responses concise and engineering-focused. Use bullet points where appropriate. Do not repeat the full analysis — answer only what the user asked.`;

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    question?: string;
    context?: string;
    filename?: string;
  } | null;

  if (!body?.question?.trim()) {
    return NextResponse.json({ error: "question is required" }, { status: 400 });
  }

  const openAiKey = process.env.OPENAI_API_KEY;
  if (!openAiKey) {
    return NextResponse.json({
      answer:
        "AI Q&A is unavailable — OPENAI_API_KEY is not configured on this server. Contact your administrator.",
    });
  }

  const contextBlock = body.context
    ? `\n\nDataset analysis context (from ${body.filename ?? "uploaded file"}):\n${body.context}`
    : "";

  const userMessage = `${contextBlock}\n\nUser question: ${body.question.trim()}`;

  try {
    const res = await fetch(OPENAI_API, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${openAiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMessage },
        ],
        max_tokens: 900,
        temperature: 0.3,
      }),
    });

    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
      return NextResponse.json({
        answer: `AI service error (${res.status}): ${err.error?.message ?? "Unknown error"}. Try again later.`,
      });
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const answer = data.choices?.[0]?.message?.content?.trim() ?? "No response from AI.";
    return NextResponse.json({ answer });
  } catch {
    return NextResponse.json({
      answer: "Network error reaching AI service. Check your connection and try again.",
    });
  }
}
