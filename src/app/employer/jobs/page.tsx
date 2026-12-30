"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n/provider";
import { PageTransition } from "@/components/ui/page-transition";
import {
  Plus,
  Briefcase,
  Loader2,
  Users,
  MapPin,
  Pencil,
  Trash2,
  X,
  Clock,
  Pause,
  Play,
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
  applications: { count: number }[];
}

const jobTypes = [
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
  { value: "remote", label: "Remote" },
];

const statusColors: Record<string, "success" | "warning" | "danger" | "default"> = {
  active: "success",
  closed: "danger",
  paused: "warning",
  draft: "default",
};

export default function EmployerJobsPage() {
  const { locale } = useI18n();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    requirements: "",
    location: "",
    salary_range: "",
    job_type: "full-time",
  });

  const supabase = createClient();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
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
    setCompanyId(company.id);

    const { data } = (await supabase
      .from("jobs")
      .select("*, applications(count)")
      .eq("company_id", company.id)
      .order("created_at", { ascending: false })) as { data: Job[] | null };

    setJobs(data || []);
    setLoading(false);
  }

  function openForm(job?: Job) {
    if (job) {
      setEditingId(job.id);
      setForm({
        title: job.title,
        description: job.description,
        requirements: job.requirements?.join("\n") || "",
        location: job.location || "",
        salary_range: job.salary_range || "",
        job_type: job.job_type,
      });
    } else {
      setEditingId(null);
      setForm({ title: "", description: "", requirements: "", location: "", salary_range: "", job_type: "full-time" });
    }
    setShowForm(true);
  }

  async function handleSave() {
    if (!form.title.trim() || !form.description.trim()) {
      toast.error(locale === "ar" ? "العنوان والوصف مطلوبان" : "Title and description are required");
      return;
    }
    if (!companyId) {
      toast.error(locale === "ar" ? "أنشئ ملف شركتك أولًا" : "Create your company profile first");
      return;
    }

    setSaving(true);
    const requirements = form.requirements.split("\n").map((r) => r.trim()).filter(Boolean);

    try {
      if (editingId) {
        const { error } = await (supabase.from("jobs") as any)
          .update({ title: form.title, description: form.description, requirements, location: form.location || null, salary_range: form.salary_range || null, job_type: form.job_type })
          .eq("id", editingId);
        if (error) throw error;
        toast.success(locale === "ar" ? "تم تحديث الوظيفة" : "Job updated");
      } else {
        const { error } = await (supabase.from("jobs") as any).insert({
          company_id: companyId, title: form.title, description: form.description, requirements, location: form.location || null, salary_range: form.salary_range || null, job_type: form.job_type, status: "active",
        });
        if (error) throw error;
        toast.success(locale === "ar" ? "تم نشر الوظيفة!" : "Job posted!");
      }
      setShowForm(false);
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(job: Job) {
    const newStatus = job.status === "active" ? "paused" : "active";
    await (supabase.from("jobs") as any).update({ status: newStatus }).eq("id", job.id);
    loadData();
  }

  async function deleteJob(id: string) {
    await supabase.from("jobs").delete().eq("id", id);
    loadData();
    toast.success(locale === "ar" ? "تم حذف الوظيفة" : "Job deleted");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!companyId) {
    return (
      <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-5">
          <Briefcase className="h-8 w-8 text-slate-300" />
        </div>
        <h2 className="text-lg font-semibold text-slate-900 mb-2">
          {locale === "ar" ? "أنشئ ملف شركتك أولًا" : "Set Up Your Company First"}
        </h2>
        <p className="text-sm text-slate-500 mb-5">
          {locale === "ar" ? "أنشئ ملف شركتك قبل نشر الوظائف" : "Create your company profile before posting jobs"}
        </p>
        <Button onClick={() => (window.location.href = "/employer/company")} className="btn-press">
          {locale === "ar" ? "إعداد الشركة" : "Set Up Company"}
        </Button>
      </div>
    );
  }

  return (
    <PageTransition className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {locale === "ar" ? "إعلانات الوظائف" : "Job Postings"}
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            {locale === "ar" ? "أنشئ وأدر إعلانات وظائفك" : "Create and manage your job postings"}
          </p>
        </div>
        <Button onClick={() => openForm()} className="btn-press">
          <Plus className="h-4 w-4" />
          {locale === "ar" ? "نشر وظيفة" : "Post New Job"}
        </Button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50/50 to-white p-6 space-y-5 animate-slide-up">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingId
                ? locale === "ar" ? "تعديل الوظيفة" : "Edit Job"
                : locale === "ar" ? "نشر وظيفة جديدة" : "Post New Job"}
            </h2>
            <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-600 transition">
              <X className="h-5 w-5" />
            </button>
          </div>

          <Input
            label={locale === "ar" ? "المسمى الوظيفي *" : "Job Title *"}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder={locale === "ar" ? "مثال: مهندس برمجيات أول" : "e.g. Senior Software Engineer"}
          />
          <Textarea
            label={locale === "ar" ? "الوصف *" : "Description *"}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder={locale === "ar" ? "صف الدور والمسؤوليات..." : "Describe the role, responsibilities..."}
          />
          <Textarea
            label={locale === "ar" ? "المتطلبات (سطر لكل متطلب)" : "Requirements (one per line)"}
            value={form.requirements}
            onChange={(e) => setForm({ ...form, requirements: e.target.value })}
            placeholder={locale === "ar" ? "3+ سنوات خبرة" : "3+ years of experience"}
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Select label={locale === "ar" ? "نوع الوظيفة" : "Job Type"} options={jobTypes} value={form.job_type} onChange={(e) => setForm({ ...form, job_type: e.target.value })} />
            <Input label={locale === "ar" ? "الموقع" : "Location"} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder={locale === "ar" ? "مسقط" : "Muscat"} />
            <Input label={locale === "ar" ? "نطاق الراتب" : "Salary Range"} value={form.salary_range} onChange={(e) => setForm({ ...form, salary_range: e.target.value })} placeholder={locale === "ar" ? "800-1200 ر.ع" : "800-1200 OMR"} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowForm(false)}>{locale === "ar" ? "إلغاء" : "Cancel"}</Button>
            <Button onClick={handleSave} loading={saving} className="btn-press">
              {editingId ? (locale === "ar" ? "تحديث" : "Update") : (locale === "ar" ? "نشر الوظيفة" : "Post Job")}
            </Button>
          </div>
        </div>
      )}

      {/* Jobs list */}
      {jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Briefcase className="h-7 w-7 text-slate-300" />
          </div>
          <p className="text-sm text-slate-500">
            {locale === "ar" ? "لم تنشر أي وظائف بعد" : "No jobs posted yet. Click \"Post New Job\" to get started."}
          </p>
        </div>
      ) : (
        <div className="space-y-3 stagger-children">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="rounded-2xl border border-slate-100 bg-white p-5 hover:border-slate-200 hover:shadow-sm transition-all group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="font-semibold text-slate-900">{job.title}</h3>
                    <Badge variant={statusColors[job.status] || "default"}>
                      {job.status}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-3 w-3" />
                      {job.job_type}
                    </span>
                    {job.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {job.location}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {job.applications?.[0]?.count || 0} {locale === "ar" ? "متقدم" : "applicants"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(job.created_at)}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0 opacity-70 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleStatus(job)}
                    className="btn-press"
                  >
                    {job.status === "active" ? (
                      <><Pause className="h-3.5 w-3.5" /> {locale === "ar" ? "إيقاف" : "Pause"}</>
                    ) : (
                      <><Play className="h-3.5 w-3.5" /> {locale === "ar" ? "تفعيل" : "Activate"}</>
                    )}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => openForm(job)} className="btn-press">
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => deleteJob(job.id)} className="btn-press">
                    <Trash2 className="h-3.5 w-3.5 text-red-500" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageTransition>
  );
}
