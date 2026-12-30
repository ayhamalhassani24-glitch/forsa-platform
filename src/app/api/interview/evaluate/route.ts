import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { chatCompletion, type ChatMessage } from "@/lib/ai/client";
import { evaluationSystemPrompt } from "@/lib/ai/prompts";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { interviewId, messages, locale } = body as {
      interviewId: string;
      messages: { role: "interviewer" | "candidate"; text: string }[];
      locale: string;
    };

    const { data: interview } = await supabase
      .from("interviews")
      .select("id, candidate_id, job:jobs(title, description, requirements)")
      .eq("id", interviewId)
      .single() as { data: any };

    if (!interview || interview.candidate_id !== user.id) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const transcript = messages
      .map((m: any) => `${m.role === "interviewer" ? "Interviewer" : "Candidate"}: ${m.text}`)
      .join("\n\n");

    const job = interview.job || {};
    const context = `Job: ${job.title}\nRequirements: ${(job.requirements || []).join(", ")}\n\nTranscript:\n${transcript}`;

    const chatMessages: ChatMessage[] = [
      { role: "system", content: evaluationSystemPrompt(locale || "en") },
      { role: "user", content: context },
    ];

    const raw = await chatCompletion(chatMessages, { temperature: 0.3, max_tokens: 1024 });

    let evaluation;
    try {
      const jsonStr = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      evaluation = JSON.parse(jsonStr);
    } catch {
      evaluation = {
        overall_score: 65,
        strengths: ["Completed the interview"],
        weaknesses: ["Evaluation parsing failed"],
        feedback: "Interview completed. Detailed evaluation unavailable.",
        category_scores: { technical: 60, communication: 65, problem_solving: 60, cultural_fit: 70, experience_relevance: 60 },
      };
    }

    await (supabase.from("interviews") as any).update({
      status: "completed",
      overall_score: evaluation.overall_score,
      score: evaluation.overall_score,
      strengths: evaluation.strengths,
      weaknesses: evaluation.weaknesses,
      feedback: evaluation.feedback,
      category_scores: evaluation.category_scores,
      transcript: messages,
      completed_at: new Date().toISOString(),
    }).eq("id", interviewId);

    return NextResponse.json({ evaluation });
  } catch (e: any) {
    if (e.message?.includes("AI_API_KEY not configured")) {
      return NextResponse.json({ error: "ai_not_configured" }, { status: 503 });
    }
    console.error("Evaluation error:", e);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
