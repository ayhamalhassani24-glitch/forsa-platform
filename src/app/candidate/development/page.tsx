"use client";

import { useState } from "react";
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
  Sparkles,
  ExternalLink,
  Star,
  Zap,
  GraduationCap,
  Users,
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

  const milestones: Milestone[] = locale === "ar"
    ? [
        { id: "1", title: "تحسين السيرة الذاتية", description: "رفع وتحسين السيرة الذاتية بالذكاء الاصطناعي", status: "completed", category: "أساسي" },
        { id: "2", title: "إكمال مقابلة تدريبية", description: "إجراء أول مقابلة مع المحاور الذكي", status: "completed", category: "أساسي" },
        { id: "3", title: "مهارات التواصل المهني", description: "دورة في التواصل المهني الفعال", status: "in_progress", category: "مهارات ناعمة" },
        { id: "4", title: "المهارات التقنية المتقدمة", description: "تعميق المعرفة التقنية في مجال التخصص", status: "pending", category: "تقني" },
        { id: "5", title: "مهارات المقابلات", description: "ورشة عمل في الاستعداد للمقابلات", status: "pending", category: "مهارات ناعمة" },
        { id: "6", title: "مشروع تطبيقي", description: "إكمال تحدٍ تطبيقي لبناء المحفظة", status: "pending", category: "عملي" },
      ]
    : [
        { id: "1", title: "Improve CV", description: "Upload and enhance your CV with AI analysis", status: "completed", category: "Essential" },
        { id: "2", title: "Complete Practice Interview", description: "Complete your first AI interviewer session", status: "completed", category: "Essential" },
        { id: "3", title: "Professional Communication", description: "Course on effective professional communication", status: "in_progress", category: "Soft Skills" },
        { id: "4", title: "Advanced Technical Skills", description: "Deepen technical knowledge in your specialization", status: "pending", category: "Technical" },
        { id: "5", title: "Interview Skills", description: "Workshop on interview preparation techniques", status: "pending", category: "Soft Skills" },
        { id: "6", title: "Applied Project", description: "Complete an applied challenge to build your portfolio", status: "pending", category: "Practical" },
      ];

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

  const completed = milestones.filter((m) => m.status === "completed").length;
  const progress = Math.round((completed / milestones.length) * 100);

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
