"use client";

import { useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  Trash2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function CVPage() {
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
    if (e.dataTransfer.files?.[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files?.[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  }

  function validateAndSetFile(f: File) {
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!validTypes.includes(f.type)) {
      toast.error("Please upload a PDF or DOCX file");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      toast.error("File must be under 10MB");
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

      await (supabase
        .from("candidate_profiles") as any)
        .update({ cv_url: filePath })
        .eq("user_id", user.id);

      setCvUrl(publicUrl);
      setCvName(file.name);
      setFile(null);
      toast.success("CV uploaded successfully");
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

      await (supabase
        .from("candidate_profiles") as any)
        .update({ cv_url: null, cv_parsed: null })
        .eq("user_id", user.id);

      setCvUrl(null);
      setCvName(null);
      setAnalysis(null);
      toast.success("CV removed");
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
      toast.success("CV analysis complete");
    } catch {
      toast.error(
        "CV analysis is not available yet. Connect your Supabase and OpenAI keys to enable it."
      );
      setAnalysis({
        score: 0,
        strengths: [],
        improvements: ["Connect AI service to enable CV analysis"],
        suggestions: ["Set up OPENAI_API_KEY in .env.local"],
      });
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My CV</h1>
        <p className="text-slate-600 mt-1">
          Upload your CV and get AI-powered analysis and improvement suggestions.
        </p>
      </div>

      {/* Upload area */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">Upload CV</h2>
        </CardHeader>
        <CardContent>
          {cvUrl ? (
            <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-4">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-green-900">
                    {cvName || "CV uploaded"}
                  </p>
                  <p className="text-xs text-green-700">
                    Your CV is on file and ready for applications.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAnalyze}
                  loading={analyzing}
                >
                  <Sparkles className="h-4 w-4" />
                  Analyze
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
                "relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors",
                dragActive
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-300 hover:border-slate-400"
              )}
            >
              <Upload className="h-10 w-10 text-slate-400 mb-3" />
              <p className="text-sm font-medium text-slate-700">
                {file ? file.name : "Drag & drop your CV here"}
              </p>
              <p className="text-xs text-slate-500 mt-1">PDF or DOCX, max 10MB</p>

              {!file && (
                <label className="mt-4 cursor-pointer">
                  <span className="rounded-lg bg-white border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition">
                    Browse files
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
                <div className="mt-4 flex gap-2">
                  <Button onClick={handleUpload} loading={uploading} size="sm">
                    <Upload className="h-4 w-4" />
                    Upload
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFile(null)}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Analysis results */}
      {analysis && (
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-slate-900">
              CV Analysis
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            {analysis.score > 0 && (
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20">
                  <svg className="h-20 w-20 -rotate-90" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="3"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke={
                        analysis.score >= 70
                          ? "#16a34a"
                          : analysis.score >= 40
                            ? "#eab308"
                            : "#dc2626"
                      }
                      strokeWidth="3"
                      strokeDasharray={`${analysis.score}, 100`}
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-lg font-bold">
                    {analysis.score}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    CV Score
                  </p>
                  <p className="text-xs text-slate-500">
                    Based on structure, content, and market fit
                  </p>
                </div>
              </div>
            )}

            {analysis.strengths.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-green-700 mb-2">
                  Strengths
                </h3>
                <ul className="space-y-1">
                  {analysis.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.improvements.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-yellow-700 mb-2">
                  Areas to Improve
                </h3>
                <ul className="space-y-1">
                  {analysis.improvements.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                      <AlertCircle className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.suggestions.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-blue-700 mb-2">
                  Suggestions
                </h3>
                <ul className="space-y-1">
                  {analysis.suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                      <Sparkles className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
