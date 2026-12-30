import { createServerSupabase } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Briefcase,
  Users,
  MessageSquare,
  Building2,
  Plus,
  ArrowRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function EmployerDashboard() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user!.id)
    .single() as { data: { full_name: string } | null };

  const { data: company } = await supabase
    .from("companies")
    .select("id, name")
    .eq("owner_id", user!.id)
    .single() as { data: { id: string; name: string } | null };

  let jobCount = 0;
  let applicationCount = 0;
  let interviewCount = 0;

  if (company) {
    const { count: jc } = await supabase
      .from("jobs")
      .select("*", { count: "exact", head: true })
      .eq("company_id", company.id);
    jobCount = jc || 0;

    const { data: companyJobs } = await supabase
      .from("jobs")
      .select("id")
      .eq("company_id", company.id) as { data: { id: string }[] | null };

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

  const stats = [
    {
      label: "Active Jobs",
      value: jobCount,
      icon: Briefcase,
      color: "text-blue-600 bg-blue-100",
    },
    {
      label: "Applications",
      value: applicationCount,
      icon: Users,
      color: "text-teal-600 bg-teal-100",
    },
    {
      label: "Interviews",
      value: interviewCount,
      icon: MessageSquare,
      color: "text-purple-600 bg-purple-100",
    },
    {
      label: "Company",
      value: company ? "Active" : "Setup",
      icon: Building2,
      color: "text-green-600 bg-green-100",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome, {profile?.full_name?.split(" ")[0] || "there"}
          </h1>
          <p className="text-slate-600 mt-1">
            {company ? company.name : "Set up your company to get started."}
          </p>
        </div>
        {company && (
          <Link href="/employer/jobs/new">
            <Button>
              <Plus className="h-4 w-4" />
              Post a Job
            </Button>
          </Link>
        )}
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

      {!company && (
        <Card>
          <CardContent className="py-12 text-center">
            <Building2 className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <h2 className="text-lg font-semibold text-slate-900">
              Set Up Your Company
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
              Create your company profile to start posting jobs and receiving
              applications.
            </p>
            <Link href="/employer/company">
              <Button className="mt-4">
                <Building2 className="h-4 w-4" />
                Create Company Profile
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {company && (
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-slate-900">
                Quick Actions
              </h2>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link
                href="/employer/jobs/new"
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition"
              >
                <div className="flex items-center gap-3">
                  <Plus className="h-5 w-5 text-blue-600" />
                  <span className="text-sm font-medium">Post a new job</span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                href="/employer/candidates"
                className="flex items-center justify-between rounded-lg border border-slate-200 p-3 hover:bg-slate-50 transition"
              >
                <div className="flex items-center gap-3">
                  <Users className="h-5 w-5 text-teal-600" />
                  <span className="text-sm font-medium">
                    Review candidates
                  </span>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-lg font-semibold text-slate-900">
                Recent Applications
              </h2>
            </CardHeader>
            <CardContent>
              {applicationCount === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  <Users className="h-10 w-10 mx-auto mb-3 text-slate-300" />
                  <p className="text-sm">No applications yet.</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Post a job to start receiving candidates.
                  </p>
                </div>
              ) : (
                <p className="text-sm text-slate-600">
                  You have {applicationCount} application(s) to review.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
