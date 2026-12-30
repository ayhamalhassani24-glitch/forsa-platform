"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/i18n/provider";
import {
  Search,
  MapPin,
  Briefcase,
  Clock,
  Building2,
  ChevronRight,
  Send,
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
      toast.success("Application submitted!");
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Browse Jobs</h1>
        <p className="text-slate-600 mt-1">
          Find and apply to opportunities that match your skills.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search by title, company, or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Job list */}
        <div className="lg:col-span-2 space-y-3">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="h-5 bg-slate-200 rounded w-3/4 mb-2" />
                    <div className="h-4 bg-slate-200 rounded w-1/2 mb-3" />
                    <div className="flex gap-2">
                      <div className="h-6 bg-slate-200 rounded w-16" />
                      <div className="h-6 bg-slate-200 rounded w-20" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredJobs.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Briefcase className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600">
                  {search ? "No jobs match your search." : "No open positions right now. Check back soon!"}
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredJobs.map((job) => (
              <Card
                key={job.id}
                className={`cursor-pointer transition-all hover:border-blue-300 ${
                  selectedJob?.id === job.id
                    ? "border-blue-500 ring-2 ring-blue-500/20"
                    : ""
                }`}
                onClick={() => setSelectedJob(job)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">
                        {job.title}
                      </h3>
                      <p className="text-sm text-slate-600 flex items-center gap-1 mt-0.5">
                        <Building2 className="h-3.5 w-3.5" />
                        {job.company?.name || "Company"}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-slate-400 shrink-0" />
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {job.location && (
                      <Badge>
                        <MapPin className="h-3 w-3 mr-1" />
                        {job.location}
                      </Badge>
                    )}
                    <Badge variant="info">{job.job_type}</Badge>
                    {appliedJobs.has(job.id) && (
                      <Badge variant="success">Applied</Badge>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-2">
                    <Clock className="h-3 w-3 inline mr-1" />
                    {formatDate(job.created_at)}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Job detail panel */}
        <div className="lg:col-span-3">
          {selectedJob ? (
            <Card className="sticky top-4">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      {selectedJob.title}
                    </h2>
                    <p className="text-slate-600 flex items-center gap-1 mt-1">
                      <Building2 className="h-4 w-4" />
                      {selectedJob.company?.name || "Company"}
                      {selectedJob.company?.industry && (
                        <span className="text-slate-400">
                          {" "}
                          · {selectedJob.company.industry}
                        </span>
                      )}
                    </p>
                  </div>
                  {appliedJobs.has(selectedJob.id) ? (
                    <Badge variant="success">Applied</Badge>
                  ) : (
                    <Button
                      onClick={() => handleApply(selectedJob.id)}
                      loading={applying}
                    >
                      <Send className="h-4 w-4" />
                      Apply Now
                    </Button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {selectedJob.location && (
                    <Badge>
                      <MapPin className="h-3 w-3 mr-1" />
                      {selectedJob.location}
                    </Badge>
                  )}
                  <Badge variant="info">{selectedJob.job_type}</Badge>
                  {selectedJob.salary_range && (
                    <Badge variant="success">{selectedJob.salary_range}</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-2">
                    Description
                  </h3>
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">
                    {selectedJob.description}
                  </p>
                </div>

                {selectedJob.requirements?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 mb-2">
                      Requirements
                    </h3>
                    <ul className="space-y-1">
                      {selectedJob.requirements.map((req, i) => (
                        <li
                          key={i}
                          className="text-sm text-slate-700 flex items-start gap-2"
                        >
                          <span className="text-blue-500 mt-1">•</span>
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">
                  Select a job to view details
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
