import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export async function GET() {
  const checks: Record<string, string> = { status: "ok", timestamp: new Date().toISOString() };

  try {
    const supabase = await createServerSupabase();
    const { error } = await supabase.from("profiles").select("id", { count: "exact", head: true });
    checks.database = error ? "error" : "ok";
  } catch {
    checks.database = "unreachable";
  }

  checks.ai = process.env.AI_API_KEY ? "configured" : "not_configured";

  const allOk = checks.database === "ok";
  return NextResponse.json(checks, { status: allOk ? 200 : 503 });
}
