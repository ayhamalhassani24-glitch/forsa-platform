"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n/provider";
import { PageTransition } from "@/components/ui/page-transition";
import {
  Search,
  MapPin,
  Briefcase,
  Clock,
  Building2,
  ChevronRight,
  Send,
  CheckCircle,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

interface Job {
  id: string;
  title: string;
  description: string;
  requirements: string[];
  location: string | null;
  salary_range: string | null;
  job_type: string;
  status: string;
  created_at: string;
  company: {
    name: string;
    logo_url: string | null;
    industry: string | null;
  } | null;
}

export default function JobsPage() {
  const { locale } = useI18n();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [applying, setApplying] = useState(false);
  const [appliedJobs, setAppliedJobs] = useState<Set<string>>(new Set());

  const supabase = createClient();

  useEffect(() => {
    loadJobs();
    loadApplications();
  }, []);

  async function loadJobs() {
    setLoading(true);
    const { data } = (await supabase
      .from("jobs")
      .select("*, company:companies(name, logo_url, industry)")
      .eq("status", "active")
      .order("created_at", { ascending: false })) as { data: Job[] | null };

    setJobs(data || []);
    setLoading(false);
  }

  async function loadApplications() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = (await supabase
      .from("applications")
      .select("job_id")
      .eq("candidate_id", user.id)) as { data: { job_id: string }[] | null };

    if (data) {
      setAppliedJobs(new Set(data.map((a) => a.job_id)));
    }
  }

  async function handleApply(jobId: string) {
    setApplying(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await (supabase.from("applications") as any).insert({
        job_id: jobId,
        candidate_id: user.id,
        status: "pending",
      });

      if (error) throw error;

      setAppliedJobs((prev) => new Set([...prev, jobId]));
      toast.success(locale === "ar" ? "تم إرسال الطلب!" : "Application submitted!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to apply");
    } finally {
      setApplying(false);
    }
  }

  const filteredJobs = jobs.filter(
    (j) =>
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.company?.name.toLowerCase().includes(search.toLowerCase()) ||
      j.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageTransition className="space-y-6 max-w-7xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "تصفح الوظائف" : "Browse Jobs"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar"
            ? "ابحث عن فرص تناسب مهاراتك وتقدم لها"
            : "Find and apply to opportunities that match your skills"}
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder={locale === "ar" ? "ابحث بالمسمى أو الشركة أو الموقع..." : "Search by title, company, or location..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-11 rounded-xl"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Results count */}
      {!loading && (
        <p className="text-xs text-slate-400">
          {filteredJobs.length} {locale === "ar" ? "وظيفة" : "job(s)"}{" "}
          {search && (locale === "ar" ? `لـ "${search}"` : `for "${search}"`)}
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Job list */}
        <div className="lg:col-span-2 space-y-3 stagger-children">
          {loading ? (
            <>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="rounded-2xl border border-slate-100 bg-white p-5">
                  <div className="h-5 skeleton-shimmer rounded w-3/4 mb-3" />
                  <div className="h-4 skeleton-shimmer rounded w-1/2 mb-4" />
                  <div className="flex gap-2">
                    <div className="h-6 skeleton-shimmer rounded-full w-20" />
                    <div className="h-6 skeleton-shimmer rounded-full w-16" />
                  </div>
                </div>
              ))}
            </>
          ) : filteredJobs.length === 0 ? (
            <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
                <Briefcase className="h-7 w-7 text-slate-300" />
              </div>
              <p className="text-sm text-slate-600">
                {search
                  ? locale === "ar"
                    ? "لا توجد وظائف تطابق بحثك"
                    : "No jobs match your search."
                  : locale === "ar"
                    ? "لا توجد وظائف متاحة حاليًا"
                    : "No open positions right now. Check back soon!"}
              </p>
            </div>
          ) : (
            filteredJobs.map((job) => (
              <button
                key={job.id}
                onClick={() => setSelectedJob(job)}
                className={`w-full text-left rounded-2xl border bg-white p-5 transition-all hover:border-blue-200 hover:shadow-sm group ${
                  selectedJob?.id === job.id
                    ? "border-blue-500 ring-2 ring-blue-500/10 shadow-sm"
                    : "border-slate-100"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-slate-900 truncate group-hover:text-blue-700 transition-colors">
                      {job.title}
                    </h3>
                    <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1">
                      <Building2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{job.company?.name || "Company"}</span>
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-300 shrink-0 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {job.location && (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 bg-slate-50 px-2.5 py-1 rounded-full">
                      <MapPin className="h-3 w-3" />
                      {job.location}
                    </span>
                  )}
                  <span className="inline-flex items-center text-xs text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                    {job.job_type}
                  </span>
                  {appliedJobs.has(job.id) && (
                    <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
                      <CheckCircle className="h-3 w-3" />
                      {locale === "ar" ? "تم التقديم" : "Applied"}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-3 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDate(job.created_at)}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-3">
          {selectedJob ? (
            <div className="rounded-2xl border border-slate-100 bg-white sticky top-4 animate-scale-in">
              {/* Header */}
              <div className="p-6 border-b border-slate-100">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="text-xl font-bold text-slate-900">
                      {selectedJob.title}
                    </h2>
                    <p className="text-slate-500 flex items-center gap-1.5 mt-1">
                      <Building2 className="h-4 w-4 shrink-0" />
                      {selectedJob.company?.name || "Company"}
                      {selectedJob.company?.industry && (
                        <span className="text-slate-400">
                          · {selectedJob.company.industry}
                        </span>
                      )}
                    </p>
                  </div>
                  {appliedJobs.has(selectedJob.id) ? (
                    <Badge variant="success" className="shrink-0">
                      <CheckCircle className="h-3.5 w-3.5" />
                      {locale === "ar" ? "تم التقديم" : "Applied"}
                    </Badge>
                  ) : (
                    <Button
                      onClick={() => handleApply(selectedJob.id)}
                      loading={applying}
                      className="shrink-0 btn-press"
                    >
                      <Send className="h-4 w-4" />
                      {locale === "ar" ? "تقدم الآن" : "Apply Now"}
                    </Button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                  {selectedJob.location && (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-full">
                      <MapPin className="h-3 w-3" />
                      {selectedJob.location}
                    </span>
                  )}
                  <span className="inline-flex items-center text-xs text-blue-600 bg-blue-50 px-3 py-1.5 rounded-full">
                    {selectedJob.job_type}
                  </span>
                  {selectedJob.salary_range && (
                    <span className="inline-flex items-center text-xs text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
                      {selectedJob.salary_range}
                    </span>
                  )}
                </div>
              </div>

              {/* Body */}
              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">
                    {locale === "ar" ? "الوصف" : "Description"}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {selectedJob.description}
                  </p>
                </div>

                {selectedJob.requirements?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-3">
                      {locale === "ar" ? "المتطلبات" : "Requirements"}
                    </h3>
                    <ul className="space-y-2">
                      {selectedJob.requirements.map((req, i) => (
                        <li
                          key={i}
                          className="text-sm text-slate-600 flex items-start gap-2.5"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 shrink-0" />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-16 text-center sticky top-4">
              <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mx-auto mb-4 shadow-sm">
                <Sparkles className="h-7 w-7 text-slate-300" />
              </div>
              <p className="text-sm font-medium text-slate-500">
                {locale === "ar" ? "اختر وظيفة لعرض التفاصيل" : "Select a job to view details"}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {locale === "ar" ? "اضغط على أي وظيفة من القائمة" : "Click any job from the list"}
              </p>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
