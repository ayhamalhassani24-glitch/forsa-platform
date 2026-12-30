"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n/provider";
import { PageTransition } from "@/components/ui/page-transition";
import {
  Users,
  Loader2,
  FileText,
  Mail,
  Clock,
  Briefcase,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

interface Application {
  id: string;
  status: string;
  created_at: string;
  candidate: {
    full_name: string;
    email: string;
  } | null;
  candidate_profile: {
    headline: string | null;
    skills: string[] | null;
    experience_years: number | null;
    cv_url: string | null;
  } | null;
  job: {
    title: string;
  } | null;
}

const statusOptions = [
  { value: "pending", label: "Pending", ar: "معلّق" },
  { value: "screening", label: "Screening", ar: "فرز" },
  { value: "interview", label: "Interview", ar: "مقابلة" },
  { value: "offered", label: "Offered", ar: "عرض" },
  { value: "hired", label: "Hired", ar: "تم التوظيف" },
  { value: "rejected", label: "Rejected", ar: "مرفوض" },
];

const statusBadge: Record<string, "default" | "info" | "warning" | "success" | "danger"> = {
  pending: "default",
  screening: "info",
  interview: "warning",
  offered: "info",
  hired: "success",
  rejected: "danger",
};

export default function CandidatesPage() {
  const { locale } = useI18n();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterJob, setFilterJob] = useState("");
  const [jobs, setJobs] = useState<{ value: string; label: string }[]>([]);

  const supabase = createClient();

  useEffect(() => {
    loadApplications();
  }, []);

  async function loadApplications() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: company } = (await supabase
      .from("companies")
      .select("id")
      .eq("owner_id", user.id)
      .single()) as { data: { id: string } | null };

    if (!company) {
      setLoading(false);
      return;
    }

    const { data: companyJobs } = (await supabase
      .from("jobs")
      .select("id, title")
      .eq("company_id", company.id)) as {
      data: { id: string; title: string }[] | null;
    };

    if (companyJobs) {
      setJobs(companyJobs.map((j) => ({ value: j.id, label: j.title })));
    }

    const jobIds = companyJobs?.map((j) => j.id) || [];
    if (jobIds.length === 0) {
      setLoading(false);
      return;
    }

    const { data } = (await supabase
      .from("applications")
      .select(
        "id, status, created_at, candidate:profiles!applications_candidate_id_fkey(full_name, email), candidate_profile:candidate_profiles!applications_candidate_id_fkey(headline, skills, experience_years, cv_url), job:jobs!applications_job_id_fkey(title)"
      )
      .in("job_id", jobIds)
      .order("created_at", { ascending: false })) as {
      data: Application[] | null;
    };

    setApplications(data || []);
    setLoading(false);
  }

  async function updateStatus(appId: string, status: string) {
    const { error } = await (supabase.from("applications") as any)
      .update({ status })
      .eq("id", appId);

    if (error) {
      toast.error("Failed to update status");
      return;
    }

    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status } : a))
    );
    toast.success(locale === "ar" ? `تم التحديث إلى ${status}` : `Status updated to ${status}`);
  }

  const filtered = applications.filter((a) => {
    if (filterStatus && a.status !== filterStatus) return false;
    if (filterJob && a.job?.title !== filterJob) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <PageTransition className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "المتقدمون" : "Candidates"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar" ? "راجع وأدر طلبات التقديم لوظائفك" : "Review and manage applications for your job postings"}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Filter className="h-3.5 w-3.5" />
          {locale === "ar" ? "فلترة:" : "Filter:"}
        </div>
        <select
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-300 focus:ring-2 focus:ring-blue-500/10 outline-none transition"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">{locale === "ar" ? "جميع الحالات" : "All Statuses"}</option>
          {statusOptions.map((s) => (
            <option key={s.value} value={s.value}>
              {locale === "ar" ? s.ar : s.label}
            </option>
          ))}
        </select>
        <select
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-300 focus:ring-2 focus:ring-blue-500/10 outline-none transition"
          value={filterJob}
          onChange={(e) => setFilterJob(e.target.value)}
        >
          <option value="">{locale === "ar" ? "جميع الوظائف" : "All Jobs"}</option>
          {jobs.map((j) => (
            <option key={j.value} value={j.label}>{j.label}</option>
          ))}
        </select>
        <span className="text-xs text-slate-400 ml-auto">
          {filtered.length} {locale === "ar" ? "متقدم" : `candidate${filtered.length !== 1 ? "s" : ""}`}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Users className="h-7 w-7 text-slate-300" />
          </div>
          <p className="text-sm text-slate-500">
            {applications.length === 0
              ? locale === "ar"
                ? "لا توجد طلبات بعد. سيظهر المتقدمون هنا بعد تقديمهم"
                : "No applications yet. Candidates will appear here once they apply."
              : locale === "ar"
                ? "لا يوجد متقدمون يطابقون الفلاتر الحالية"
                : "No candidates match the current filters."}
          </p>
        </div>
      ) : (
        <div className="space-y-3 stagger-children">
          {filtered.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl border border-slate-100 bg-white p-5 hover:border-slate-200 hover:shadow-sm transition-all group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {/* Avatar */}
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center text-white text-xs font-semibold shrink-0">
                      {(app.candidate?.full_name || "?")[0].toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-slate-900">
                          {app.candidate?.full_name || "Unknown"}
                        </h3>
                        <Badge variant={statusBadge[app.status] || "default"}>
                          {locale === "ar"
                            ? statusOptions.find((s) => s.value === app.status)?.ar || app.status
                            : app.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                        <Briefcase className="h-3 w-3 shrink-0" />
                        {locale === "ar" ? "تقدم لـ" : "Applied for"}{" "}
                        <span className="font-medium text-slate-700">{app.job?.title}</span>
                      </p>
                    </div>
                  </div>

                  {app.candidate_profile?.headline && (
                    <p className="text-sm text-slate-600 mt-2 ml-11">{app.candidate_profile.headline}</p>
                  )}

                  <div className="flex flex-wrap gap-3 mt-2 ml-11 text-xs text-slate-500">
                    {app.candidate?.email && (
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {app.candidate.email}
                      </span>
                    )}
                    {app.candidate_profile?.experience_years != null && (
                      <span>{app.candidate_profile.experience_years} {locale === "ar" ? "سنوات خبرة" : "years exp."}</span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(app.created_at)}
                    </span>
                  </div>

                  {app.candidate_profile?.skills && app.candidate_profile.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2.5 ml-11">
                      {app.candidate_profile.skills.slice(0, 5).map((s) => (
                        <span key={s} className="rounded-full bg-slate-50 border border-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
                          {s}
                        </span>
                      ))}
                      {app.candidate_profile.skills.length > 5 && (
                        <span className="text-xs text-slate-400 self-center">+{app.candidate_profile.skills.length - 5}</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  <select
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-300 focus:ring-2 focus:ring-blue-500/10 outline-none transition"
                    value={app.status}
                    onChange={(e) => updateStatus(app.id, e.target.value)}
                  >
                    {statusOptions.map((s) => (
                      <option key={s.value} value={s.value}>
                        {locale === "ar" ? s.ar : s.label}
                      </option>
                    ))}
                  </select>
                  {app.candidate_profile?.cv_url && (
                    <Button variant="outline" size="sm" className="btn-press">
                      <FileText className="h-3 w-3" />
                      {locale === "ar" ? "السيرة" : "CV"}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
