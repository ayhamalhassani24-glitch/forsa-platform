"use client";

import { useI18n } from "@/i18n/provider";
import { PageTransition } from "@/components/ui/page-transition";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Users } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface JobRow {
  id: string;
  title: string;
  status: string;
  job_type: string;
  created_at: string;
  company: { name: string } | null;
  applications: { count: number }[];
}

const statusColors: Record<string, "success" | "warning" | "danger" | "default"> = {
  active: "success", closed: "danger", paused: "warning", draft: "default",
};

export function AdminJobsClient({ jobs }: { jobs: JobRow[] }) {
  const { locale } = useI18n();

  return (
    <PageTransition className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "الوظائف" : "Jobs"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar" ? "جميع الوظائف المنشورة على المنصة" : "All jobs posted on the platform"}
        </p>
      </div>

      <p className="text-xs text-slate-400">{jobs.length} {locale === "ar" ? "وظيفة" : "job(s)"}</p>

      {jobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
          <Briefcase className="h-7 w-7 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">{locale === "ar" ? "لا توجد وظائف" : "No jobs posted"}</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "الوظيفة" : "Job"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "الشركة" : "Company"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "النوع" : "Type"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "الحالة" : "Status"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "المتقدمون" : "Applicants"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "النشر" : "Posted"}</th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((j) => (
                  <tr key={j.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                    <td className="px-5 py-3 font-medium text-slate-900">{j.title}</td>
                    <td className="px-5 py-3 text-slate-600">{j.company?.name || "—"}</td>
                    <td className="px-5 py-3"><Badge variant="info">{j.job_type}</Badge></td>
                    <td className="px-5 py-3"><Badge variant={statusColors[j.status] || "default"}>{j.status}</Badge></td>
                    <td className="px-5 py-3 text-slate-600">
                      <span className="inline-flex items-center gap-1"><Users className="h-3 w-3" />{j.applications?.[0]?.count || 0}</span>
                    </td>
                    <td className="px-5 py-3 text-slate-500 text-xs">{formatDate(j.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
