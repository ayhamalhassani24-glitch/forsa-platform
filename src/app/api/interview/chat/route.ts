import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { chatCompletion, type ChatMessage } from "@/lib/ai/client";
import { interviewSystemPrompt } from "@/lib/ai/prompts";
import { rateLimit } from "@/lib/security/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { ok } = rateLimit(`interview-chat:${user.id}`, 30, 60_000);
    if (!ok) return NextResponse.json({ error: "Rate limited" }, { status: 429 });

    const body = await req.json();
    const { interviewId, messages, locale } = body as {
      interviewId: string;
      messages: { role: "interviewer" | "candidate"; text: string }[];
      locale: string;
    };

    const { data: interview } = await supabase
      .from("interviews")
      .select("id, candidate_id, job:jobs(title, description, requirements, company:companies(name))")
      .eq("id", interviewId)
      .single() as { data: any };

    if (!interview || interview.candidate_id !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const job = interview.job || {};
    const systemMsg = interviewSystemPrompt(
      job.title || "Position",
      job.description || "",
      job.requirements || [],
      job.company?.name || "Company",
      locale || "en"
    );

    const chatMessages: ChatMessage[] = [
      { role: "system", content: systemMsg },
      ...messages.map((m: any) => ({
        role: m.role === "interviewer" ? "assistant" as const : "user" as const,
        content: m.text,
      })),
    ];

    const reply = await chatCompletion(chatMessages, { temperature: 0.7, max_tokens: 512 });

    return NextResponse.json({ reply, complete: reply.includes("[INTERVIEW_COMPLETE]") });
  } catch (e: any) {
    if (e.message?.includes("AI_API_KEY not configured")) {
      return NextResponse.json({ error: "ai_not_configured" }, { status: 503 });
    }
    console.error("Interview chat error:", e);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
