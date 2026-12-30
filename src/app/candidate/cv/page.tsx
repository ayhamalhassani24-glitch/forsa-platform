"use client";

import { useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/provider";
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Trash2,
  Sparkles,
  FileUp,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function CVPage() {
  const { locale } = useI18n();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [cvUrl, setCvUrl] = useState<string | null>(null);
  const [cvName, setCvName] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<{
    score: number;
    strengths: string[];
    improvements: string[];
    suggestions: string[];
  } | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const supabase = createClient();

  const loadExistingCV = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = (await supabase
      .from("candidate_profiles")
      .select("cv_url")
      .eq("user_id", user.id)
      .single()) as { data: { cv_url: string | null } | null };

    if (profile?.cv_url) {
      setCvUrl(profile.cv_url);
      const parts = profile.cv_url.split("/");
      setCvName(decodeURIComponent(parts[parts.length - 1]));
    }
  }, [supabase]);

  useState(() => {
    loadExistingCV();
  });

  function handleDrag(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) validateAndSetFile(e.dataTransfer.files[0]);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files?.[0]) validateAndSetFile(e.target.files[0]);
  }

  function validateAndSetFile(f: File) {
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!validTypes.includes(f.type)) {
      toast.error(locale === "ar" ? "يرجى رفع ملف PDF أو DOCX" : "Please upload a PDF or DOCX file");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      toast.error(locale === "ar" ? "حجم الملف يجب أن يكون أقل من 10MB" : "File must be under 10MB");
      return;
    }
    setFile(f);
    setAnalysis(null);
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const ext = file.name.split(".").pop();
      const filePath = `${user.id}/${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("cvs")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("cvs").getPublicUrl(filePath);

      await (supabase.from("candidate_profiles") as any)
        .update({ cv_url: filePath })
        .eq("user_id", user.id);

      setCvUrl(publicUrl);
      setCvName(file.name);
      setFile(null);
      toast.success(locale === "ar" ? "تم رفع السيرة الذاتية" : "CV uploaded successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemoveCV() {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      await (supabase.from("candidate_profiles") as any)
        .update({ cv_url: null, cv_parsed: null })
        .eq("user_id", user.id);

      setCvUrl(null);
      setCvName(null);
      setAnalysis(null);
      toast.success(locale === "ar" ? "تم حذف السيرة الذاتية" : "CV removed");
    } catch {
      toast.error("Failed to remove CV");
    }
  }

  async function handleAnalyze() {
    setAnalyzing(true);
    try {
      const res = await fetch("/api/cv/analyze", { method: "POST" });
      if (!res.ok) throw new Error("Analysis failed");
      const data = await res.json();
      setAnalysis(data);
      toast.success(locale === "ar" ? "اكتمل تحليل السيرة الذاتية" : "CV analysis complete");
    } catch {
      toast.error(
        locale === "ar"
          ? "تحليل السيرة الذاتية غير متاح حاليًا"
          : "CV analysis is not available yet. Connect your Supabase and OpenAI keys to enable it."
      );
      setAnalysis({
        score: 0,
        strengths: [],
        improvements: [locale === "ar" ? "يرجى ربط خدمة الذكاء الاصطناعي" : "Connect AI service to enable CV analysis"],
        suggestions: [locale === "ar" ? "أضف OPENAI_API_KEY في .env.local" : "Set up OPENAI_API_KEY in .env.local"],
      });
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "سيرتي الذاتية" : "My CV"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar"
            ? "ارفع سيرتك الذاتية واحصل على تحليل وتوصيات بالذكاء الاصطناعي"
            : "Upload your CV and get AI-powered analysis and improvement suggestions"}
        </p>
      </div>

      {/* Upload area */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-center gap-2 mb-5">
          <FileUp className="h-5 w-5 text-blue-600" />
          <h2 className="text-base font-semibold text-slate-900">
            {locale === "ar" ? "رفع السيرة الذاتية" : "Upload CV"}
          </h2>
        </div>

        {cvUrl ? (
          <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-green-900">{cvName || "CV uploaded"}</p>
                <p className="text-xs text-green-700">
                  {locale === "ar" ? "سيرتك الذاتية جاهزة للتقديم" : "Your CV is on file and ready for applications"}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleAnalyze} loading={analyzing}>
                <Sparkles className="h-4 w-4" />
                {locale === "ar" ? "حلّل" : "Analyze"}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleRemoveCV}>
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>
          </div>
        ) : (
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={cn(
              "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 transition-all",
              dragActive
                ? "border-blue-500 bg-blue-50"
                : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
            )}
          >
            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mb-4">
              <Upload className="h-7 w-7 text-blue-500" />
            </div>
            <p className="text-sm font-medium text-slate-700">
              {file
                ? file.name
                : locale === "ar"
                  ? "اسحب وأفلت سيرتك الذاتية هنا"
                  : "Drag & drop your CV here"}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {locale === "ar" ? "PDF أو DOCX، بحد أقصى 10MB" : "PDF or DOCX, max 10MB"}
            </p>

            {!file && (
              <label className="mt-5 cursor-pointer">
                <span className="rounded-xl bg-white border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition shadow-sm">
                  {locale === "ar" ? "تصفح الملفات" : "Browse files"}
                </span>
                <input
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}

            {file && (
              <div className="mt-5 flex gap-2">
                <Button onClick={handleUpload} loading={uploading} size="sm">
                  <Upload className="h-4 w-4" />
                  {locale === "ar" ? "ارفع" : "Upload"}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setFile(null)}>
                  {locale === "ar" ? "إلغاء" : "Cancel"}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Analysis */}
      {analysis && (
        <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-900">
              {locale === "ar" ? "تحليل السيرة الذاتية" : "CV Analysis"}
            </h2>
          </div>

          {analysis.score > 0 && (
            <div className="flex items-center gap-5">
              <div className="relative h-20 w-20">
                <svg className="h-20 w-20 -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#f1f5f9"
                    strokeWidth="3"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke={analysis.score >= 70 ? "#16a34a" : analysis.score >= 40 ? "#eab308" : "#dc2626"}
                    strokeWidth="3"
                    strokeDasharray={`${analysis.score}, 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-slate-900">
                  {analysis.score}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {locale === "ar" ? "نقاط السيرة الذاتية" : "CV Score"}
                </p>
                <p className="text-xs text-slate-500">
                  {locale === "ar"
                    ? "بناءً على البنية والمحتوى والملاءمة"
                    : "Based on structure, content, and market fit"}
                </p>
              </div>
            </div>
          )}

          {analysis.strengths.length > 0 && (
            <div className="rounded-xl bg-green-50 p-4 space-y-2">
              <h3 className="text-sm font-semibold text-green-800">
                {locale === "ar" ? "نقاط القوة" : "Strengths"}
              </h3>
              <ul className="space-y-1.5">
                {analysis.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-green-800">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {analysis.improvements.length > 0 && (
            <div className="rounded-xl bg-amber-50 p-4 space-y-2">
              <h3 className="text-sm font-semibold text-amber-800">
                {locale === "ar" ? "نقاط التحسين" : "Areas to Improve"}
              </h3>
              <ul className="space-y-1.5">
                {analysis.improvements.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-amber-800">
                    <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {analysis.suggestions.length > 0 && (
            <div className="rounded-xl bg-blue-50 p-4 space-y-2">
              <h3 className="text-sm font-semibold text-blue-800">
                {locale === "ar" ? "اقتراحات" : "Suggestions"}
              </h3>
              <ul className="space-y-1.5">
                {analysis.suggestions.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-blue-800">
                    <Sparkles className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
