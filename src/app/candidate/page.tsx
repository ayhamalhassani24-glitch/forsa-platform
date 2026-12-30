import { createServerSupabase } from "@/lib/supabase/server";
import { CandidateDashboardClient } from "./dashboard-client";

export const dynamic = "force-dynamic";

export default async function CandidateDashboard() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = (await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user!.id)
    .single()) as { data: { full_name: string } | null };

  const { data: candidateProfile } = (await supabase
    .from("candidate_profiles")
    .select("cv_url, readiness_score, skills")
    .eq("user_id", user!.id)
    .single()) as {
    data: {
      cv_url: string | null;
      readiness_score: number | null;
      skills: string[];
    } | null;
  };

  const { count: applicationCount } = await supabase
    .from("applications")
    .select("*", { count: "exact", head: true })
    .eq("candidate_id", user!.id);

  const { count: interviewCount } = await supabase
    .from("interviews")
    .select("*", { count: "exact", head: true })
    .eq("candidate_id", user!.id);

  return (
    <CandidateDashboardClient
      firstName={profile?.full_name?.split(" ")[0] || ""}
      hasCv={!!candidateProfile?.cv_url}
      readinessScore={candidateProfile?.readiness_score ?? null}
      skillsCount={candidateProfile?.skills?.length || 0}
      applicationCount={applicationCount || 0}
      interviewCount={interviewCount || 0}
    />
  );
}
