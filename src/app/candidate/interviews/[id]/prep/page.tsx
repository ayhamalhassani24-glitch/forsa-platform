"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/i18n/provider";
import { PageTransition } from "@/components/ui/page-transition";
import { Button } from "@/components/ui/button";
import {
  Mic,
  Camera,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Play,
  Shield,
  Clock,
  Loader2,
  MessageSquare,
  Lightbulb,
  Volume2,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

interface InterviewData {
  id: string;
  status: string;
  job: {
    title: string;
    description: string;
    requirements: string[];
    company: {
      name: string;
    } | null;
  } | null;
}

export default function InterviewPrepPage() {
  const { locale } = useI18n();
  const params = useParams();
  const router = useRouter();
  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [micReady, setMicReady] = useState(false);
  const [checkingMic, setCheckingMic] = useState(false);
  const [starting, setStarting] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    loadInterview();
  }, []);

  async function loadInterview() {
    const { data } = (await supabase
      .from("interviews")
      .select("id, status, job:jobs(title, description, requirements, company:companies(name))")
      .eq("id", params.id as string)
      .single()) as { data: InterviewData | null };

    setInterview(data);
    setLoading(false);
  }

  async function checkMicrophone() {
    setCheckingMic(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setMicReady(true);
      toast.success(locale === "ar" ? "الميكروفون جاهز" : "Microphone ready!");
    } catch {
      toast.error(locale === "ar" ? "لا يمكن الوصول للميكروفون" : "Cannot access microphone");
    } finally {
      setCheckingMic(false);
    }
  }

  async function startInterview() {
    if (!interview) return;
    setStarting(true);

    await (supabase.from("interviews") as any)
      .update({ status: "in_progress", started_at: new Date().toISOString() })
      .eq("id", interview.id);

    router.push(`/candidate/interviews/${interview.id}/session`);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!interview) {
    return (
      <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center">
        <p className="text-slate-500">{locale === "ar" ? "المقابلة غير موجودة" : "Interview not found"}</p>
      </div>
    );
  }

  const tips = locale === "ar"
    ? [
        "اختر مكانًا هادئًا بعيدًا عن الضوضاء",
        "تأكد من استقرار اتصال الإنترنت",
        "أجب بوضوح وبشكل مفصل",
        "لا توجد إجابات خاطئة — كن صادقًا",
        "المقابلة تتكيف مع إجاباتك",
      ]
    : [
        "Find a quiet place free from noise",
        "Make sure your internet connection is stable",
        "Answer clearly and in detail",
        "There are no wrong answers — be honest",
        "The interview adapts to your responses",
      ];

  return (
    <PageTransition className="max-w-3xl mx-auto space-y-6">
      <Link href="/candidate/interviews" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition">
        <ArrowLeft className="h-4 w-4" />
        {locale === "ar" ? "العودة للمقابلات" : "Back to interviews"}
      </Link>

      {/* Header */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center shrink-0">
            <MessageSquare className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {locale === "ar" ? "استعد للمقابلة" : "Interview Preparation"}
            </h1>
            <p className="text-slate-600 mt-0.5">
              {interview.job?.title}
              {interview.job?.company?.name && ` — ${interview.job.company.name}`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* About the interview */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              {locale === "ar" ? "عن المقابلة" : "About this interview"}
            </h2>
          </div>
          <div className="space-y-3 text-sm text-slate-600">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                <MessageSquare className="h-4 w-4 text-blue-600" />
              </div>
              <span>{locale === "ar" ? "15–20 سؤالًا تكيفيًا" : "15–20 adaptive questions"}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center shrink-0">
                <Clock className="h-4 w-4 text-teal-600" />
              </div>
              <span>{locale === "ar" ? "20–30 دقيقة تقريبًا" : "Approximately 20–30 minutes"}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
                <Volume2 className="h-4 w-4 text-green-600" />
              </div>
              <span>{locale === "ar" ? "مقابلة صوتية تفاعلية" : "Interactive voice interview"}</span>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-semibold text-slate-900">
              {locale === "ar" ? "نصائح" : "Tips"}
            </h2>
          </div>
          <ul className="space-y-2.5">
            {tips.map((tip, i) => (
              <li key={i} className="text-sm text-slate-600 flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center text-xs font-semibold shrink-0 mt-0.5">
                  {i + 1}
                </span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Mic check */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-center gap-2 mb-4">
          <Mic className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            {locale === "ar" ? "فحص الميكروفون" : "Microphone Check"}
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
            micReady ? "bg-green-50" : "bg-slate-50"
          }`}>
            {micReady ? (
              <CheckCircle className="h-6 w-6 text-green-500" />
            ) : (
              <Mic className="h-6 w-6 text-slate-400" />
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm text-slate-700">
              {micReady
                ? locale === "ar" ? "الميكروفون جاهز ويعمل" : "Microphone is ready and working"
                : locale === "ar" ? "اختبر الميكروفون قبل البدء" : "Test your microphone before starting"}
            </p>
          </div>
          {!micReady && (
            <Button variant="outline" onClick={checkMicrophone} loading={checkingMic} className="btn-press">
              {locale === "ar" ? "اختبر" : "Test"}
            </Button>
          )}
        </div>
      </div>

      {/* Privacy note */}
      <div className="rounded-2xl border border-blue-100 bg-blue-50/30 p-5">
        <div className="flex gap-3">
          <Shield className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-sm text-slate-700">
            <p className="font-medium text-slate-900 mb-1">
              {locale === "ar" ? "الخصوصية والأمان" : "Privacy & Security"}
            </p>
            <p>
              {locale === "ar"
                ? "بياناتك محمية. لن تُستخدم إجاباتك إلا لأغراض التقييم. القرار النهائي يبقى بيد الشركة."
                : "Your data is protected. Responses are used only for evaluation. The final hiring decision always stays with the employer."}
            </p>
          </div>
        </div>
      </div>

      {/* Start button */}
      <div className="flex justify-center pt-2">
        <Button
          size="lg"
          onClick={startInterview}
          loading={starting}
          disabled={!micReady}
          className="btn-press px-10 h-12 text-base rounded-2xl"
        >
          <Play className="h-5 w-5" />
          {locale === "ar" ? "ابدأ المقابلة" : "Start Interview"}
        </Button>
      </div>
      {!micReady && (
        <p className="text-center text-xs text-slate-400">
          {locale === "ar" ? "اختبر الميكروفون أولًا للمتابعة" : "Test your microphone first to continue"}
        </p>
      )}
    </PageTransition>
  );
}
