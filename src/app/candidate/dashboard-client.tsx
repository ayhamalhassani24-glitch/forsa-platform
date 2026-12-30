"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Briefcase,
  MessageSquare,
  TrendingUp,
  ArrowRight,
  Sparkles,
  User,
  BookOpen,
  Target,
  Zap,
} from "lucide-react";

interface Props {
  firstName: string;
  hasCv: boolean;
  readinessScore: number | null;
  skillsCount: number;
  applicationCount: number;
  interviewCount: number;
}

export function CandidateDashboardClient({
  firstName,
  hasCv,
  readinessScore,
  skillsCount,
  applicationCount,
  interviewCount,
}: Props) {
  const { t, locale } = useI18n();

  const stats = [
    {
      label: t("candidate.applications"),
      value: applicationCount,
      icon: Briefcase,
      gradient: "from-blue-500 to-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: t("candidate.interviews"),
      value: interviewCount,
      icon: MessageSquare,
      gradient: "from-teal-500 to-teal-600",
      bg: "bg-teal-50",
    },
    {
      label: t("candidate.readiness"),
      value: readinessScore ? `${readinessScore}%` : "—",
      icon: TrendingUp,
      gradient: "from-green-500 to-green-600",
      bg: "bg-green-50",
    },
    {
      label: t("candidate.skills"),
      value: skillsCount,
      icon: Sparkles,
      gradient: "from-purple-500 to-purple-600",
      bg: "bg-purple-50",
    },
  ];

  const quickActions = [
    ...(!hasCv
      ? [
          {
            href: "/candidate/cv",
            icon: FileText,
            label: t("candidate.uploadCv"),
            desc:
              locale === "ar"
                ? "ارفع سيرتك الذاتية للحصول على تحليل بالذكاء الاصطناعي"
                : "Upload your CV to get AI-powered analysis",
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
        ]
      : []),
    {
      href: "/candidate/jobs",
      icon: Briefcase,
      label: t("candidate.browseJobs"),
      desc:
        locale === "ar"
          ? "تصفح الوظائف المتاحة وتقدم للمناسبة"
          : "Browse available positions and apply",
      color: "text-teal-600",
      bg: "bg-teal-50",
    },
    {
      href: "/candidate/profile",
      icon: User,
      label: t("candidate.viewProfile"),
      desc:
        locale === "ar"
          ? "أكمل ملفك الشخصي لزيادة فرصك"
          : "Complete your profile to improve your chances",
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
  ];

  const greeting = firstName
    ? locale === "ar"
      ? `أهلاً، ${firstName}`
      : `Welcome back, ${firstName}`
    : t("candidate.welcome");

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{greeting}</h1>
        <p className="text-slate-500 mt-1">{t("candidate.dashboardSubtitle")}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 card-hover"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500 mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              </div>
              <div
                className={`inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} text-white`}
              >
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-3 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {t("candidate.quickActions")}
          </h2>
          <div className="space-y-3">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 hover:border-slate-200 hover:shadow-sm transition-all group"
              >
                <div
                  className={`shrink-0 w-11 h-11 rounded-xl ${action.bg} flex items-center justify-center group-hover:scale-105 transition-transform`}
                >
                  <action.icon className={`h-5 w-5 ${action.color}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {action.label}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{action.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            ))}
          </div>
        </div>

        {/* Activity / Progress */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {t("candidate.recentActivity")}
          </h2>
          <div className="rounded-2xl border border-slate-100 bg-white p-6">
            {applicationCount === 0 ? (
              <div className="text-center py-6">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4">
                  <Target className="h-7 w-7 text-slate-300" />
                </div>
                <p className="text-sm font-medium text-slate-900 mb-1">
                  {locale === "ar" ? "لا توجد طلبات بعد" : "No applications yet"}
                </p>
                <p className="text-xs text-slate-500 mb-4">
                  {t("candidate.noActivity")}
                </p>
                <Link href="/candidate/jobs">
                  <Button variant="outline" size="sm">
                    {t("candidate.browseJobs")}
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50">
                  <Briefcase className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {applicationCount}{" "}
                      {locale === "ar" ? "طلب نشط" : "active application(s)"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {locale === "ar"
                        ? "تابع حالة طلباتك"
                        : "Track your application status"}
                    </p>
                  </div>
                </div>
                {interviewCount > 0 && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-teal-50">
                    <MessageSquare className="h-5 w-5 text-teal-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {interviewCount}{" "}
                        {locale === "ar" ? "مقابلة" : "interview(s)"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {locale === "ar"
                          ? "مقابلات مجدولة أو مكتملة"
                          : "Scheduled or completed"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Readiness card */}
          <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-blue-50 to-teal-50 p-6">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="h-5 w-5 text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-900">
                {locale === "ar" ? "مستوى الجاهزية" : "Readiness Level"}
              </h3>
            </div>
            {readinessScore ? (
              <>
                <div className="relative h-2 bg-white rounded-full overflow-hidden mb-2">
                  <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-teal-500 rounded-full"
                    style={{ width: `${readinessScore}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500">
                  {readinessScore}%{" "}
                  {locale === "ar" ? "جاهز" : "ready"}
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-500">
                {locale === "ar"
                  ? "أكمل مقابلة لمعرفة مستواك"
                  : "Complete an interview to see your readiness score"}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
