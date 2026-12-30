import { createServerSupabase } from "@/lib/supabase/server";
import { AdminJobsClient } from "./client";

export const dynamic = "force-dynamic";

export default async function AdminJobsPage() {
  const supabase = await createServerSupabase();
  const { data } = (await supabase
    .from("jobs")
    .select("id, title, status, job_type, created_at, company:companies(name), applications(count)")
    .order("created_at", { ascending: false })
    .limit(100)) as { data: any[] | null };

  return <AdminJobsClient jobs={data || []} />;
}
