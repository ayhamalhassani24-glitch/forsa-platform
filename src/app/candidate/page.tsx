import { createServerSupabase } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  FileText,
  Briefcase,
  MessageSquare,
  TrendingUp,
  ArrowRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CandidateDashboard() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user!.id)
    .single() as { data: { full_name: string } | null };

  const { data: candidateProfile } = await supabase
    .from("candidate_profiles")
    .select("cv_url, readiness_score, skills")
    .eq("user_id", user!.id)
    .single() as { data: { cv_url: string | null; readiness_score: number | null; skills: string[] } | null };

  const { count: applicationCount } = await supabase
    .from("applications")
    .select("*", { count: "exact", head: true })
    .eq("candidate_id", user!.id);

  const { count: interviewCount } = await supabase
    .from("interviews")
    .select("*", { count: "exact", head: true })
    .eq("candidate_id", user!.id);

  const stats = [
    {
      label: "Applications",
      value: applicationCount || 0,
      icon: Briefcase,
      color: "text-blue-600 bg-blue-100",
    },
    {
      label: "Interviews",
      value: interviewCount || 0,
      icon: MessageSquare,
      color: "text-teal-600 bg-teal-100",
    },
    {
      label: "Readiness",
      value: candidateProfile?.readiness_score
        ? `${candidateProfile.readiness_score}%`
        : "—",
      icon: TrendingUp,
      color: "text-green-600 bg-green-100",
    },
    {
      label: "Skills",
      value: candidateProfile?.skills?.length || 0,
      icon: FileText,
      color: "text-purple-600 bg-purple-100",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, {profile?.full_name?.split(" ")[0] || "there"}
        </h1>
        <p className="text-slate-600 mt-1">
          Here&apos;s your career progress overview.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div
                  className={`h-10 w-10 rounded-lg flex items-center justify-center ${stat.color}`}
                >
                  <stat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {stat.value}
                  </p>
                  <p className="text-xs text-slate-500">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-slate-900">
              Quick Actions
            </h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {!candidateProfile?.cv_url && (
              <Link
                href="/candidate/cv"
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium">Upload your CV</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            )}
            <Link
              href="/candidate/jobs"
              className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition"
            >
              <div className="flex items-center gap-3">
                <Briefcase className="h-5 w-5 text-teal-600" />
                <span className="text-sm font-medium">Browse open jobs</span>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
            <Link
              href="/candidate/profile"
              className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition"
            >
              <div className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium">
                  Complete your profile
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-slate-900">
              Recent Activity
            </h2>
          </CardHeader>
          <CardContent>
            {(applicationCount || 0) === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Briefcase className="h-10 w-10 mx-auto mb-3 text-slate-300" />
                <p className="text-sm">No applications yet.</p>
                <Link href="/candidate/jobs">
                  <Button variant="outline" size="sm" className="mt-3">
                    Find Jobs
                  </Button>
                </Link>
              </div>
            ) : (
              <p className="text-sm text-slate-600">
                You have {applicationCount} application(s) in progress.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
