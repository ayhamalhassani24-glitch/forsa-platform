"use client";

import { useI18n } from "@/i18n/provider";
import { PageTransition } from "@/components/ui/page-transition";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Star } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface InterviewRow {
  id: string;
  status: string;
  score: number | null;
  created_at: string;
  completed_at: string | null;
  candidate: { full_name: string } | null;
  job: { title: string } | null;
}

const statusBadge: Record<string, "default" | "info" | "success" | "danger"> = {
  pending: "default", in_progress: "info", completed: "success", cancelled: "danger",
};

export function AdminInterviewsClient({ interviews }: { interviews: InterviewRow[] }) {
  const { locale } = useI18n();

  return (
    <PageTransition className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "المقابلات" : "Interviews"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar" ? "جميع المقابلات على المنصة" : "All interviews conducted on the platform"}
        </p>
      </div>

      <p className="text-xs text-slate-400">{interviews.length} {locale === "ar" ? "مقابلة" : "interview(s)"}</p>

      {interviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
          <MessageSquare className="h-7 w-7 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">{locale === "ar" ? "لا توجد مقابلات" : "No interviews yet"}</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "المرشح" : "Candidate"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "الوظيفة" : "Job"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "الحالة" : "Status"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "التقييم" : "Score"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "التاريخ" : "Date"}</th>
                </tr>
              </thead>
              <tbody>
                {interviews.map((i) => (
                  <tr key={i.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center text-white text-xs font-semibold">
                          {(i.candidate?.full_name || "?")[0].toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-900">{i.candidate?.full_name || "—"}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{i.job?.title || "—"}</td>
                    <td className="px-5 py-3"><Badge variant={statusBadge[i.status] || "default"}>{i.status}</Badge></td>
                    <td className="px-5 py-3">
                      {i.score != null ? (
                        <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
                          <Star className="h-3 w-3" />{i.score}%
                        </span>
                      ) : "—"}
                    </td>
                    <td className="px-5 py-3 text-slate-500 text-xs">{formatDate(i.created_at)}</td>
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
