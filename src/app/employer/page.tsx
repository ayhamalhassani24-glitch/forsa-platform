import { createServerSupabase } from "@/lib/supabase/server";
import { EmployerDashboardClient } from "./dashboard-client";

export const dynamic = "force-dynamic";

export default async function EmployerDashboard() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = (await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user!.id)
    .single()) as { data: { full_name: string } | null };

  const { data: company } = (await supabase
    .from("companies")
    .select("id, name")
    .eq("owner_id", user!.id)
    .single()) as { data: { id: string; name: string } | null };

  let jobCount = 0;
  let applicationCount = 0;
  let interviewCount = 0;

  if (company) {
    const { count: jc } = await supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("company_id", company.id);
    jobCount = jc || 0;

    const { data: companyJobs } = (await supabase
      .from("jobs")
      .select("id")
      .eq("company_id", company.id)) as { data: { id: string }[] | null };

    if (companyJobs && companyJobs.length > 0) {
      const jobIds = companyJobs.map((j) => j.id);
      const { count: ac } = await supabase
        .from("applications")
        .select("*", { count: "exact", head: true })
        .in("job_id", jobIds);
      applicationCount = ac || 0;

      const { count: ic } = await supabase
        .from("interviews")
        .select("*", { count: "exact", head: true })
        .in("job_id", jobIds);
      interviewCount = ic || 0;
    }
  }

  return (
    <EmployerDashboardClient
      firstName={profile?.full_name?.split(" ")[0] || ""}
      companyName={company?.name || null}
      hasCompany={!!company}
      jobCount={jobCount}
      applicationCount={applicationCount}
      interviewCount={interviewCount}
    />
  );
}
