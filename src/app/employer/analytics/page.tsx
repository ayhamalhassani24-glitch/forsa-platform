"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/i18n/provider";
import { PageTransition, StaggerContainer } from "@/components/ui/page-transition";
import {
  BarChart3,
  TrendingUp,
  Users,
  Briefcase,
  Clock,
  Target,
  CheckCircle,
  Loader2,
} from "lucide-react";

interface PipelineData {
  pending: number;
  screening: number;
  interview: number;
  offered: number;
  hired: number;
  rejected: number;
}

export default function EmployerAnalyticsPage() {
  const { locale } = useI18n();
  const [loading, setLoading] = useState(true);
  const [totalApplications, setTotalApplications] = useState(0);
  const [totalInterviews, setTotalInterviews] = useState(0);
  const [totalHired, setTotalHired] = useState(0);
  const [activeJobs, setActiveJobs] = useState(0);
  const [pipeline, setPipeline] = useState<PipelineData>({
    pending: 0, screening: 0, interview: 0, offered: 0, hired: 0, rejected: 0,
  });

  const supabase = createClient();

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    const { data: company } = await supabase
      .from("companies")
      .select("id")
      .eq("owner_id", user.id)
      .single() as { data: { id: string } | null };

    if (!company) { setLoading(false); return; }

    const { data: jobs } = await supabase
      .from("jobs")
      .select("id, status")
      .eq("company_id", company.id) as { data: { id: string; status: string }[] | null };

    if (!jobs || jobs.length === 0) { setLoading(false); return; }

    setActiveJobs(jobs.filter((j) => j.status === "active").length);
    const jobIds = jobs.map((j) => j.id);

    const { data: applications } = await supabase
      .from("applications")
      .select("status")
      .in("job_id", jobIds) as { data: { status: string }[] | null };

    const apps = applications || [];
    setTotalApplications(apps.length);
    setTotalHired(apps.filter((a) => a.status === "hired").length);

    const p: PipelineData = { pending: 0, screening: 0, interview: 0, offered: 0, hired: 0, rejected: 0 };
    apps.forEach((a) => {
      if (a.status in p) p[a.status as keyof PipelineData]++;
    });
    setPipeline(p);

    const { count: ic } = await supabase
      .from("interviews")
      .select("*", { count: "exact", head: true })
      .in("job_id", jobIds);
    setTotalInterviews(ic || 0);

    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const hireRate = totalApplications > 0 ? Math.round((totalHired / totalApplications) * 100) : 0;

  const stats = [
    { label: locale === "ar" ? "الوظائف النشطة" : "Active Jobs", value: String(activeJobs), icon: Briefcase, color: "bg-blue-50 text-blue-600" },
    { label: locale === "ar" ? "إجمالي الطلبات" : "Total Applications", value: String(totalApplications), icon: Users, color: "bg-teal-50 text-teal-600" },
    { label: locale === "ar" ? "المقابلات" : "Interviews", value: String(totalInterviews), icon: Target, color: "bg-purple-50 text-purple-600" },
    { label: locale === "ar" ? "معدل التوظيف" : "Hire Rate", value: `${hireRate}%`, icon: CheckCircle, color: "bg-green-50 text-green-600" },
  ];

  const pipelineTotal = Math.max(totalApplications, 1);
  const pipelineBars = [
    { label: locale === "ar" ? "معلّق" : "Pending", count: pipeline.pending, color: "bg-slate-300" },
    { label: locale === "ar" ? "فرز" : "Screening", count: pipeline.screening, color: "bg-blue-300" },
    { label: locale === "ar" ? "مقابلة" : "Interview", count: pipeline.interview, color: "bg-blue-400" },
    { label: locale === "ar" ? "عرض" : "Offered", count: pipeline.offered, color: "bg-blue-500" },
    { label: locale === "ar" ? "توظيف" : "Hired", count: pipeline.hired, color: "bg-teal-500" },
  ];

  return (
    <PageTransition className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "التحليلات" : "Analytics"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar" ? "تتبع أداء إعلاناتك وعملية التوظيف" : "Track your posting performance and hiring pipeline"}
        </p>
      </div>

      <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-slate-100 bg-white p-5">
            <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
              <s.icon className="h-5 w-5" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </StaggerContainer>

      {/* Pipeline chart */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            {locale === "ar" ? "مسار التوظيف" : "Hiring Pipeline"}
          </h2>
        </div>
        {totalApplications === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">
            {locale === "ar" ? "لا توجد طلبات بعد" : "No applications yet"}
          </p>
        ) : (
          <div className="flex items-end justify-between gap-3 h-48 px-4">
            {pipelineBars.map((bar) => (
              <div key={bar.label} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex items-end justify-center" style={{ height: "160px" }}>
                  <div
                    className={`w-full max-w-[48px] rounded-t-lg ${bar.color} transition-all`}
                    style={{ height: `${Math.max((bar.count / pipelineTotal) * 100, bar.count > 0 ? 8 : 2)}%` }}
                  />
                </div>
                <span className="text-xs text-slate-500 text-center">{bar.label}</span>
                <span className="text-xs font-medium text-slate-700">{bar.count}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Skills gap */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-amber-500" />
          <h2 className="text-sm font-semibold text-slate-900">
            {locale === "ar" ? "أبرز الفجوات المهارية" : "Top Skills Gaps"}
          </h2>
        </div>
        <p className="text-sm text-slate-400 text-center py-8">
          {locale === "ar" ? "ستظهر البيانات بعد إجراء المقابلات" : "Data will appear after interviews are conducted"}
        </p>
      </div>
    </PageTransition>
  );
}
