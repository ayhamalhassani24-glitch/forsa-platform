import { createServerSupabase } from "@/lib/supabase/server";
import { AdminDashboardClient } from "./dashboard-client";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = await createServerSupabase();

  const { count: userCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  const { count: companyCount } = await supabase
    .from("companies")
    .select("*", { count: "exact", head: true });

  const { count: jobCount } = await supabase
    .from("jobs")
    .select("*", { count: "exact", head: true });

  const { count: interviewCount } = await supabase
    .from("interviews")
    .select("*", { count: "exact", head: true });

  return (
    <AdminDashboardClient
      stats={{
        users: userCount || 0,
        companies: companyCount || 0,
        jobs: jobCount || 0,
        interviews: interviewCount || 0,
      }}
    />
  );
}
