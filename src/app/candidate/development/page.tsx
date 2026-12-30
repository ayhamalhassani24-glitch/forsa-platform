"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/i18n/provider";
import { PageTransition, StaggerContainer } from "@/components/ui/page-transition";
import { Button } from "@/components/ui/button";
import {
  Target,
  BookOpen,
  CheckCircle,
  Circle,
  Clock,
  TrendingUp,
  ExternalLink,
  Zap,
  GraduationCap,
  Users,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface Milestone {
  id: string;
  title: string;
  description: string;
  status: "completed" | "in_progress" | "pending";
  category: string;
}

export default function DevelopmentPlanPage() {
  const { locale } = useI18n();
  const [loading, setLoading] = useState(true);
  const [hasCv, setHasCv] = useState(false);
  const [hasInterview, setHasInterview] = useState(false);
  const [weaknesses, setWeaknesses] = useState<string[]>([]);
  const [readinessScore, setReadinessScore] = useState<number | null>(null);

  const supabase = createClient();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    const { data: cp } = await supabase
      .from("candidate_profiles")
      .select("cv_url, readiness_score")
      .eq("user_id", user.id)
      .single() as { data: { cv_url: string | null; readiness_score: number | null } | null };

    setHasCv(!!cp?.cv_url);
    setReadinessScore(cp?.readiness_score ?? null);

    const { data: interviews } = await supabase
      .from("interviews")
      .select("status, weaknesses, overall_score")
      .eq("candidate_id", user.id)
      .order("created_at", { ascending: false }) as { data: { status: string; weaknesses: string[]; overall_score: number | null }[] | null };

    if (interviews && interviews.length > 0) {
      setHasInterview(true);
      const allWeaknesses = interviews.flatMap((i) => i.weaknesses || []);
      const unique = [...new Set(allWeaknesses)];
      setWeaknesses(unique.slice(0, 6));
    }

    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const baseMilestones: Milestone[] = [
    {
      id: "cv",
      title: locale === "ar" ? "تحسين السيرة الذاتية" : "Improve CV",
      description: locale === "ar" ? "رفع وتحسين السيرة الذاتية بالذكاء الاصطناعي" : "Upload and enhance your CV with AI analysis",
      status: hasCv ? "completed" : "pending",
      category: locale === "ar" ? "أساسي" : "Essential",
    },
    {
      id: "interview",
      title: locale === "ar" ? "إكمال مقابلة تدريبية" : "Complete Practice Interview",
      description: locale === "ar" ? "إجراء أول مقابلة مع المحاور الذكي" : "Complete your first AI interviewer session",
      status: hasInterview ? "completed" : "pending",
      category: locale === "ar" ? "أساسي" : "Essential",
    },
  ];

  const weaknessMilestones: Milestone[] = weaknesses.map((w, i) => ({
    id: `weakness-${i}`,
    title: w,
    description: locale === "ar" ? "مجال تطوير مقترح من نتائج المقابلة" : "Suggested improvement area from interview results",
    status: "pending" as const,
    category: locale === "ar" ? "تطوير" : "Development",
  }));

  const milestones = [...baseMilestones, ...weaknessMilestones];
  const completed = milestones.filter((m) => m.status === "completed").length;
  const progress = milestones.length > 0 ? Math.round((completed / milestones.length) * 100) : 0;

  const resources = locale === "ar"
    ? [
        { title: "دورة مهارات المقابلات", provider: "معهد التطوير المهني", type: "ورشة حضورية", icon: Users },
        { title: "التواصل المهني الفعال", provider: "منصة تعليمية", type: "دورة إلكترونية", icon: GraduationCap },
        { title: "البرمجة المتقدمة", provider: "أكاديمية التقنية", type: "برنامج تدريبي", icon: Zap },
      ]
    : [
        { title: "Interview Skills Workshop", provider: "Professional Dev Institute", type: "In-person", icon: Users },
        { title: "Effective Communication", provider: "Learning Platform", type: "Online Course", icon: GraduationCap },
        { title: "Advanced Programming", provider: "Tech Academy", type: "Training Program", icon: Zap },
      ];

  return (
    <PageTransition className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "خطة التطوير" : "Development Plan"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar"
            ? "خطتك الشخصية للتطوير بناءً على نتائج مقابلاتك"
            : "Your personalized development plan based on interview results"}
        </p>
      </div>

      {/* Progress overview */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              {locale === "ar" ? "التقدم العام" : "Overall Progress"}
            </h2>
          </div>
          <span className="text-sm font-bold text-blue-600">{progress}%</span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-teal-400 transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-3 text-xs text-slate-500">
          <span>{completed} {locale === "ar" ? "مكتمل" : "completed"}</span>
          <span>{milestones.length - completed} {locale === "ar" ? "متبقي" : "remaining"}</span>
        </div>
      </div>

      {!hasInterview && (
        <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-5 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-slate-900">
              {locale === "ar" ? "أكمل مقابلة للحصول على خطة تطوير مخصصة" : "Complete an interview to get a personalized development plan"}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {locale === "ar" ? "ستظهر نقاط التطوير بناءً على نتائج مقابلاتك مع المحاور الذكي" : "Development areas will appear based on your AI interview results"}
            </p>
          </div>
        </div>
      )}

      {/* Milestones */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-center gap-2 mb-5">
          <Target className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            {locale === "ar" ? "الأهداف" : "Milestones"}
          </h2>
        </div>
        <StaggerContainer className="space-y-3">
          {milestones.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-3 p-4 rounded-xl border transition-all ${
                m.status === "completed"
                  ? "border-green-100 bg-green-50/30"
                  : m.status === "in_progress"
                    ? "border-blue-100 bg-blue-50/30"
                    : "border-slate-100 bg-white"
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {m.status === "completed" ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : m.status === "in_progress" ? (
                  <Clock className="h-5 w-5 text-blue-500" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className={`text-sm font-medium ${m.status === "completed" ? "text-slate-500 line-through" : "text-slate-900"}`}>
                    {m.title}
                  </h3>
                  <Badge variant={m.status === "completed" ? "success" : m.status === "in_progress" ? "info" : "default"}>
                    {m.category}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">{m.description}</p>
              </div>
            </div>
          ))}
        </StaggerContainer>
      </div>

      {/* Recommended resources */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-center gap-2 mb-5">
          <BookOpen className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            {locale === "ar" ? "مصادر تعلم مقترحة" : "Recommended Resources"}
          </h2>
        </div>
        <StaggerContainer className="space-y-3">
          {resources.map((res, i) => (
            <div
              key={i}
              className="flex items-center gap-3 p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0 group-hover:bg-blue-100 transition">
                <res.icon className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-slate-900">{res.title}</h3>
                <p className="text-xs text-slate-500">{res.type} · {res.provider}</p>
              </div>
              <ExternalLink className="h-4 w-4 text-slate-300 group-hover:text-blue-500 transition" />
            </div>
          ))}
        </StaggerContainer>
      </div>
    </PageTransition>
  );
}
