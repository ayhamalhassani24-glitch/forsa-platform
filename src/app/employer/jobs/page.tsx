"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n/provider";
import {
  Plus,
  Briefcase,
  Loader2,
  Users,
  Eye,
  Pencil,
  Trash2,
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
      setForm({
        title: "",
        description: "",
        requirements: "",
        location: "",
        salary_range: "",
        job_type: "full-time",
      });
    }
    setShowForm(true);
  }

  async function handleSave() {
    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Title and description are required");
      return;
    }
    if (!companyId) {
      toast.error("Create your company profile first");
      return;
    }

    setSaving(true);
    const requirements = form.requirements
      .split("\n")
      .map((r) => r.trim())
      .filter(Boolean);

    try {
      if (editingId) {
        const { error } = await (supabase
          .from("jobs") as any)
          .update({
            title: form.title,
            description: form.description,
            requirements,
            location: form.location || null,
            salary_range: form.salary_range || null,
            job_type: form.job_type,
          })
          .eq("id", editingId);
        if (error) throw error;
        toast.success("Job updated");
      } else {
        const { error } = await (supabase.from("jobs") as any).insert({
          company_id: companyId,
          title: form.title,
          description: form.description,
          requirements,
          location: form.location || null,
          salary_range: form.salary_range || null,
          job_type: form.job_type,
          status: "active",
        });
        if (error) throw error;
        toast.success("Job posted!");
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
    toast.success("Job deleted");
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
      <Card>
        <CardContent className="p-12 text-center">
          <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-900 mb-2">
            Set Up Your Company First
          </h2>
          <p className="text-slate-600 mb-4">
            Create your company profile before posting jobs.
          </p>
          <Button onClick={() => (window.location.href = "/employer/company")}>
            Set Up Company
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Job Postings</h1>
          <p className="text-slate-600 mt-1">
            Create and manage your job postings.
          </p>
        </div>
        <Button onClick={() => openForm()}>
          <Plus className="h-4 w-4" />
          Post New Job
        </Button>
      </div>

      {/* Job form modal */}
      {showForm && (
        <Card className="border-blue-200 bg-blue-50/30">
          <CardHeader className="flex flex-row items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              {editingId ? "Edit Job" : "Post New Job"}
            </h2>
            <button onClick={() => setShowForm(false)}>
              <X className="h-5 w-5 text-slate-400" />
            </button>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Job Title *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Senior Software Engineer"
            />
            <Textarea
              label="Description *"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe the role, responsibilities, and what makes it great..."
            />
            <Textarea
              label="Requirements (one per line)"
              value={form.requirements}
              onChange={(e) =>
                setForm({ ...form, requirements: e.target.value })
              }
              placeholder="3+ years of experience&#10;Bachelor's degree in CS&#10;Strong communication skills"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select
                label="Job Type"
                options={jobTypes}
                value={form.job_type}
                onChange={(e) =>
                  setForm({ ...form, job_type: e.target.value })
                }
              />
              <Input
                label="Location"
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                placeholder="e.g. Muscat"
              />
              <Input
                label="Salary Range"
                value={form.salary_range}
                onChange={(e) =>
                  setForm({ ...form, salary_range: e.target.value })
                }
                placeholder="e.g. 800-1200 OMR"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} loading={saving}>
                {editingId ? "Update" : "Post Job"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Jobs list */}
      {jobs.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600">
              No jobs posted yet. Click &quot;Post New Job&quot; to get started.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => (
            <Card key={job.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {job.title}
                      </h3>
                      <Badge variant={statusColors[job.status] || "default"}>
                        {job.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                      <span>{job.job_type}</span>
                      {job.location && (
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {job.location}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {job.applications?.[0]?.count || 0} applicants
                      </span>
                      <span>{formatDate(job.created_at)}</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleStatus(job)}
                    >
                      {job.status === "active" ? "Pause" : "Activate"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openForm(job)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteJob(job.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
