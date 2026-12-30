"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/i18n/provider";
import { PageTransition, StaggerContainer } from "@/components/ui/page-transition";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Target,
  BookOpen,
  Loader2,
  Sparkles,
  ArrowRight,
  Award,
} from "lucide-react";

interface InterviewResult {
  id: string;
  overall_score: number | null;
  score: number | null;
  feedback: string | null;
  strengths: string[] | null;
  weaknesses: string[] | null;
  category_scores: Record<string, number> | null;
  completed_at: string | null;
  job: {
    title: string;
    company: { name: string } | null;
  } | null;
}

export default function InterviewResultsPage() {
  const { locale } = useI18n();
  const params = useParams();
  const [result, setResult] = useState<InterviewResult | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => { loadResult(); }, []);

  async function loadResult() {
    const { data } = await supabase
      .from("interviews")
      .select("id, overall_score, score, feedback, strengths, weaknesses, category_scores, completed_at, job:jobs(title, company:companies(name))")
      .eq("id", params.id as string)
      .single() as { data: InterviewResult | null };

    setResult(data);
    setLoading(false);
  }

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;
  if (!result) return <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center"><p className="text-slate-500">{locale === "ar" ? "النتائج غير متوفرة" : "Results not available"}</p></div>;

  const score = result.overall_score || result.score || 0;
  const scoreColor = score >= 80 ? "text-green-600" : score >= 60 ? "text-blue-600" : "text-amber-600";
  const scoreLabel = score >= 80 ? (locale === "ar" ? "ممتاز" : "Excellent") : score >= 60 ? (locale === "ar" ? "جيد" : "Good") : (locale === "ar" ? "يحتاج تطوير" : "Needs Improvement");

  const strengths = result.strengths?.length ? result.strengths : (locale === "ar"
    ? ["التواصل الواضح والمباشر", "معرفة تقنية قوية", "قدرة على حل المشكلات"]
    : ["Clear and direct communication", "Strong technical knowledge", "Problem-solving ability"]);

  const weaknesses = result.weaknesses?.length ? result.weaknesses : (locale === "ar"
    ? ["التعمق في الإجابات التقنية", "إعطاء أمثلة عملية أكثر", "تحسين مهارات العرض"]
    : ["Deepen technical answers", "Provide more practical examples", "Improve presentation skills"]);

  const categories = result.category_scores || { technical: 60, communication: 65, problem_solving: 60, cultural_fit: 70, experience_relevance: 60 };
  const catLabels: Record<string, string> = locale === "ar"
    ? { technical: "تقني", communication: "تواصل", problem_solving: "حل مشكلات", cultural_fit: "ملاءمة ثقافية", experience_relevance: "خبرة" }
    : { technical: "Technical", communication: "Communication", problem_solving: "Problem Solving", cultural_fit: "Cultural Fit", experience_relevance: "Experience" };

  const recommendations = locale === "ar"
    ? [
        { title: "دورة مهارات المقابلات", type: "ورشة عمل", provider: "معهد التطوير المهني" },
        { title: "التواصل المهني الفعال", type: "دورة إلكترونية", provider: "منصة تعليمية" },
        { title: "المهارات التقنية المتقدمة", type: "برنامج تدريبي", provider: "أكاديمية التقنية" },
      ]
    : [
        { title: "Interview Skills Workshop", type: "Workshop", provider: "Professional Development Institute" },
        { title: "Effective Professional Communication", type: "Online Course", provider: "Learning Platform" },
        { title: "Advanced Technical Skills", type: "Training Program", provider: "Tech Academy" },
      ];

  return (
    <PageTransition className="max-w-3xl mx-auto space-y-6">
      <Link href="/candidate/interviews" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition">
        <ArrowLeft className="h-4 w-4" /> {locale === "ar" ? "العودة للمقابلات" : "Back to interviews"}
      </Link>

      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center shrink-0">
            <Award className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{locale === "ar" ? "نتائج المقابلة" : "Interview Results"}</h1>
            <p className="text-slate-500 mt-0.5">{result.job?.title}{result.job?.company?.name && ` — ${result.job.company.name}`}</p>
          </div>
        </div>
      </div>

      {/* Score ring */}
      <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center">
        <div className="relative w-32 h-32 mx-auto mb-4">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="52" fill="none" stroke="#f1f5f9" strokeWidth="10" />
            <circle cx="60" cy="60" r="52" fill="none" stroke="url(#scoreGrad)" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(score / 100) * 327} 327`} className="transition-all duration-1000" />
            <defs><linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#14b8a6" /></linearGradient></defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-bold ${scoreColor}`}>{score}%</span>
          </div>
        </div>
        <p className={`text-lg font-semibold ${scoreColor}`}>{scoreLabel}</p>
        {result.feedback && <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">{result.feedback}</p>}
      </div>

      {/* Category scores */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900">{locale === "ar" ? "التقييم التفصيلي" : "Detailed Scores"}</h2>
        {Object.entries(categories).map(([key, val]) => (
          <div key={key} className="space-y-1">
            <div className="flex justify-between text-xs"><span className="text-slate-600">{catLabels[key] || key}</span><span className="font-medium text-slate-900">{val}%</span></div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-teal-400 transition-all duration-700" style={{ width: `${val}%` }} />
            </div>
          </div>
        ))}
      </div>

      <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-green-100 bg-green-50/30 p-6 space-y-4">
          <div className="flex items-center gap-2"><TrendingUp className="h-4 w-4 text-green-600" /><h2 className="text-sm font-semibold text-slate-900">{locale === "ar" ? "نقاط القوة" : "Strengths"}</h2></div>
          <ul className="space-y-2.5">{strengths.map((s, i) => <li key={i} className="text-sm text-slate-700 flex items-start gap-2.5"><CheckCircle className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />{s}</li>)}</ul>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-amber-50/30 p-6 space-y-4">
          <div className="flex items-center gap-2"><Target className="h-4 w-4 text-amber-600" /><h2 className="text-sm font-semibold text-slate-900">{locale === "ar" ? "فرص التطوير" : "Areas for Improvement"}</h2></div>
          <ul className="space-y-2.5">{weaknesses.map((s, i) => <li key={i} className="text-sm text-slate-700 flex items-start gap-2.5"><TrendingDown className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />{s}</li>)}</ul>
        </div>
      </StaggerContainer>

      <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-blue-600" /><h2 className="text-sm font-semibold text-slate-900">{locale === "ar" ? "توصيات للتطوير" : "Development Recommendations"}</h2></div>
        <div className="space-y-3">
          {recommendations.map((rec, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-blue-50/50 transition">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center shrink-0"><Sparkles className="h-4 w-4 text-blue-600" /></div>
              <div className="flex-1 min-w-0"><p className="text-sm font-medium text-slate-900">{rec.title}</p><p className="text-xs text-slate-500">{rec.type} · {rec.provider}</p></div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
        <Link href="/candidate/development"><Button className="btn-press"><Target className="h-4 w-4" />{locale === "ar" ? "عرض خطة التطوير" : "View Development Plan"}</Button></Link>
        <Link href="/candidate/jobs"><Button variant="outline" className="btn-press">{locale === "ar" ? "تصفح وظائف أخرى" : "Browse More Jobs"}<ArrowRight className="h-4 w-4" /></Button></Link>
      </div>
    </PageTransition>
  );
}
