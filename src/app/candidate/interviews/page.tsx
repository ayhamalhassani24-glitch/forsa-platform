"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { PageTransition, StaggerContainer } from "@/components/ui/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  MessageSquare,
  Clock,
  CheckCircle,
  Play,
  ArrowRight,
  Loader2,
  Sparkles,
  Calendar,
  Timer,
  Star,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Interview {
  id: string;
  status: string;
  score: number | null;
  feedback: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  job: {
    title: string;
    company: {
      name: string;
    } | null;
  } | null;
}

const statusConfig: Record<string, { badge: "default" | "info" | "warning" | "success" | "danger"; icon: typeof Clock; labelEn: string; labelAr: string }> = {
  pending: { badge: "default", icon: Clock, labelEn: "Pending", labelAr: "معلّقة" },
  in_progress: { badge: "info", icon: Play, labelEn: "In Progress", labelAr: "جارية" },
  completed: { badge: "success", icon: CheckCircle, labelEn: "Completed", labelAr: "مكتملة" },
  cancelled: { badge: "danger", icon: Clock, labelEn: "Cancelled", labelAr: "ملغاة" },
};

export default function InterviewsPage() {
  const { locale } = useI18n();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    loadInterviews();
  }, []);

  async function loadInterviews() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = (await supabase
      .from("interviews")
      .select("*, job:jobs(title, company:companies(name))")
      .eq("candidate_id", user.id)
      .order("created_at", { ascending: false })) as { data: Interview[] | null };

    setInterviews(data || []);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <PageTransition className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "المقابلات" : "My Interviews"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar"
            ? "تابع مقابلاتك مع المحاور الذكي واستعرض نتائجك"
            : "Track your AI interviews and review your results"}
        </p>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            label: locale === "ar" ? "إجمالي المقابلات" : "Total",
            value: interviews.length,
            icon: MessageSquare,
            color: "text-blue-600 bg-blue-50",
          },
          {
            label: locale === "ar" ? "مكتملة" : "Completed",
            value: interviews.filter((i) => i.status === "completed").length,
            icon: CheckCircle,
            color: "text-green-600 bg-green-50",
          },
          {
            label: locale === "ar" ? "متوسط التقييم" : "Avg. Score",
            value: (() => {
              const scored = interviews.filter((i) => i.score != null);
              if (scored.length === 0) return "—";
              return Math.round(scored.reduce((s, i) => s + (i.score || 0), 0) / scored.length) + "%";
            })(),
            icon: Star,
            color: "text-amber-600 bg-amber-50",
          },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-100 bg-white p-4 text-center">
            <div className={`w-9 h-9 rounded-xl ${stat.color} flex items-center justify-center mx-auto mb-2`}>
              <stat.icon className="h-4 w-4" />
            </div>
            <p className="text-xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-xs text-slate-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {interviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Sparkles className="h-7 w-7 text-slate-300" />
          </div>
          <h3 className="font-semibold text-slate-900 mb-1">
            {locale === "ar" ? "لا توجد مقابلات بعد" : "No interviews yet"}
          </h3>
          <p className="text-sm text-slate-500 mb-5">
            {locale === "ar"
              ? "قدّم على وظيفة لبدء مقابلة ذكية مع المحاور"
              : "Apply to a job to start a smart AI interview"}
          </p>
          <Link href="/candidate/jobs">
            <Button className="btn-press">
              {locale === "ar" ? "تصفح الوظائف" : "Browse Jobs"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      ) : (
        <StaggerContainer className="space-y-3">
          {interviews.map((interview) => {
            const config = statusConfig[interview.status] || statusConfig.pending;
            const StatusIcon = config.icon;
            return (
              <div
                key={interview.id}
                className="rounded-2xl border border-slate-100 bg-white p-5 hover:border-slate-200 hover:shadow-sm transition-all group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center shrink-0">
                      <MessageSquare className="h-5 w-5 text-white" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-slate-900">
                          {interview.job?.title || (locale === "ar" ? "مقابلة" : "Interview")}
                        </h3>
                        <Badge variant={config.badge}>
                          <StatusIcon className="h-3 w-3" />
                          {locale === "ar" ? config.labelAr : config.labelEn}
                        </Badge>
                      </div>
                      {interview.job?.company?.name && (
                        <p className="text-sm text-slate-500 mt-0.5">{interview.job.company.name}</p>
                      )}
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {formatDate(interview.created_at)}
                        </span>
                        {interview.score != null && (
                          <span className="inline-flex items-center gap-1 text-amber-600">
                            <Star className="h-3 w-3" />
                            {interview.score}%
                          </span>
                        )}
                        {interview.completed_at && interview.started_at && (
                          <span className="inline-flex items-center gap-1">
                            <Timer className="h-3 w-3" />
                            {Math.round(
                              (new Date(interview.completed_at).getTime() -
                                new Date(interview.started_at).getTime()) /
                                60000
                            )}{" "}
                            {locale === "ar" ? "دقيقة" : "min"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {interview.status === "pending" ? (
                      <Link href={`/candidate/interviews/${interview.id}/prep`}>
                        <Button size="sm" className="btn-press">
                          <Play className="h-3.5 w-3.5" />
                          {locale === "ar" ? "ابدأ" : "Start"}
                        </Button>
                      </Link>
                    ) : interview.status === "in_progress" ? (
                      <Link href={`/candidate/interviews/${interview.id}/session`}>
                        <Button size="sm" className="btn-press">
                          <Play className="h-3.5 w-3.5" />
                          {locale === "ar" ? "أكمل" : "Resume"}
                        </Button>
                      </Link>
                    ) : interview.status === "completed" ? (
                      <Link href={`/candidate/interviews/${interview.id}/results`}>
                        <Button variant="outline" size="sm" className="btn-press">
                          {locale === "ar" ? "النتائج" : "Results"}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </StaggerContainer>
      )}
    </PageTransition>
  );
}
