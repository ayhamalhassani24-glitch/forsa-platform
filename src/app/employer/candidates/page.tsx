"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { useI18n } from "@/i18n/provider";
import {
  Users,
  Loader2,
  FileText,
  Mail,
  CheckCircle,
  XCircle,
  Clock,
  ChevronDown,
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
  { value: "pending", label: "Pending" },
  { value: "screening", label: "Screening" },
  { value: "interview", label: "Interview" },
  { value: "offered", label: "Offered" },
  { value: "hired", label: "Hired" },
  { value: "rejected", label: "Rejected" },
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
    const { error } = await (supabase
      .from("applications") as any)
      .update({ status })
      .eq("id", appId);

    if (error) {
      toast.error("Failed to update status");
      return;
    }

    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status } : a))
    );
    toast.success(`Status updated to ${status}`);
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Candidates</h1>
        <p className="text-slate-600 mt-1">
          Review and manage applications for your job postings.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          {statusOptions.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          value={filterJob}
          onChange={(e) => setFilterJob(e.target.value)}
        >
          <option value="">All Jobs</option>
          {jobs.map((j) => (
            <option key={j.value} value={j.label}>
              {j.label}
            </option>
          ))}
        </select>
        <span className="text-sm text-slate-500 self-center">
          {filtered.length} candidate{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600">
              {applications.length === 0
                ? "No applications yet. Candidates will appear here once they apply."
                : "No candidates match the current filters."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => (
            <Card key={app.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-900">
                        {app.candidate?.full_name || "Unknown"}
                      </h3>
                      <Badge variant={statusBadge[app.status] || "default"}>
                        {app.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Applied for{" "}
                      <span className="font-medium text-slate-700">
                        {app.job?.title}
                      </span>
                    </p>
                    {app.candidate_profile?.headline && (
                      <p className="text-sm text-slate-600 mt-1">
                        {app.candidate_profile.headline}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                      {app.candidate?.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {app.candidate.email}
                        </span>
                      )}
                      {app.candidate_profile?.experience_years != null && (
                        <span>
                          {app.candidate_profile.experience_years} years exp.
                        </span>
                      )}
                      <span>
                        <Clock className="h-3 w-3 inline mr-1" />
                        Applied {formatDate(app.created_at)}
                      </span>
                    </div>
                    {app.candidate_profile?.skills &&
                      app.candidate_profile.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {app.candidate_profile.skills
                            .slice(0, 5)
                            .map((s) => (
                              <span
                                key={s}
                                className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                              >
                                {s}
                              </span>
                            ))}
                          {app.candidate_profile.skills.length > 5 && (
                            <span className="text-xs text-slate-400">
                              +{app.candidate_profile.skills.length - 5} more
                            </span>
                          )}
                        </div>
                      )}
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <select
                      className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
                      value={app.status}
                      onChange={(e) => updateStatus(app.id, e.target.value)}
                    >
                      {statusOptions.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    {app.candidate_profile?.cv_url && (
                      <Button variant="outline" size="sm">
                        <FileText className="h-3 w-3" />
                        CV
                      </Button>
                    )}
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
