import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { chatCompletion, type ChatMessage } from "@/lib/ai/client";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabase();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { cvText, locale } = await req.json();
    if (!cvText || typeof cvText !== "string" || cvText.length > 50000) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const lang = locale === "ar" ? "Arabic" : "English";
    const messages: ChatMessage[] = [
      {
        role: "system",
        content: `You are Forsa's CV enhancement engine. Improve the CV text below.

RULES:
- Respond in ${lang}.
- Reorganize sections for clarity and ATS readability.
- Improve phrasing and formatting.
- NEVER invent experiences, skills, or qualifications that are not in the original.
- NEVER add fake metrics or achievements.
- Keep all factual content truthful and accurate.
- Output only the enhanced CV text, no commentary.`,
      },
      { role: "user", content: cvText },
    ];

    const enhanced = await chatCompletion(messages, { temperature: 0.4, max_tokens: 4096 });
    return NextResponse.json({ enhanced });
  } catch (e: any) {
    if (e.message?.includes("AI_API_KEY not configured")) {
      return NextResponse.json({ error: "ai_not_configured" }, { status: 503 });
    }
    console.error("CV enhance error:", e);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
