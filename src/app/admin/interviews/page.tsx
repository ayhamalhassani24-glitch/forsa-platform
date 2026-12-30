import { createServerSupabase } from "@/lib/supabase/server";
import { AdminInterviewsClient } from "./client";

export const dynamic = "force-dynamic";

export default async function AdminInterviewsPage() {
  const supabase = await createServerSupabase();
  const { data } = (await supabase
    .from("interviews")
    .select("id, status, score, created_at, completed_at, candidate:profiles!interviews_candidate_id_fkey(full_name), job:jobs(title)")
    .order("created_at", { ascending: false })
    .limit(100)) as { data: any[] | null };

  return <AdminInterviewsClient interviews={data || []} />;
}
