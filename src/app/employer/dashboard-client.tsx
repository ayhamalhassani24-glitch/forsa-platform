"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  Users,
  MessageSquare,
  Building2,
  Plus,
  ArrowRight,
  BarChart3,
  Target,
} from "lucide-react";

interface Props {
  firstName: string;
  companyName: string | null;
  hasCompany: boolean;
  jobCount: number;
  applicationCount: number;
  interviewCount: number;
}

export function EmployerDashboardClient({
  firstName,
  companyName,
  hasCompany,
  jobCount,
  applicationCount,
  interviewCount,
}: Props) {
  const { t, locale } = useI18n();

  const stats = [
    {
      label: t("employer.activeJobs"),
      value: jobCount,
      icon: Briefcase,
      gradient: "from-blue-500 to-blue-600",
    },
    {
      label: t("employer.totalApplicants"),
      value: applicationCount,
      icon: Users,
      gradient: "from-teal-500 to-teal-600",
    },
    {
      label: t("employer.scheduledInterviews"),
      value: interviewCount,
      icon: MessageSquare,
      gradient: "from-purple-500 to-purple-600",
    },
    {
      label: t("employer.companiesManaged"),
      value: hasCompany
        ? locale === "ar"
          ? "نشطة"
          : "Active"
        : locale === "ar"
          ? "إعداد"
          : "Setup",
      icon: Building2,
      gradient: "from-green-500 to-green-600",
    },
  ];

  const greeting = firstName
    ? locale === "ar"
      ? `أهلاً، ${firstName}`
      : `Welcome, ${firstName}`
    : t("employer.welcome");

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{greeting}</h1>
          <p className="text-slate-500 mt-1">
            {companyName || t("employer.setupCompany")}
          </p>
        </div>
        {hasCompany && (
          <Link href="/employer/jobs">
            <Button>
              <Plus className="h-4 w-4" />
              {t("employer.postJob")}
            </Button>
          </Link>
        )}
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

      {/* No company */}
      {!hasCompany && (
        <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-5">
            <Building2 className="h-8 w-8 text-slate-300" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            {locale === "ar" ? "أنشئ ملف شركتك" : "Set Up Your Company"}
          </h2>
          <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
            {locale === "ar"
              ? "أنشئ ملف شركتك للبدء بنشر الوظائف واستقبال الطلبات"
              : "Create your company profile to start posting jobs and receiving applications"}
          </p>
          <Link href="/employer/company">
            <Button className="mt-5">
              <Building2 className="h-4 w-4" />
              {locale === "ar" ? "إنشاء ملف الشركة" : "Create Company Profile"}
            </Button>
          </Link>
        </div>
      )}

      {/* Quick actions + recent */}
      {hasCompany && (
        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">
              {locale === "ar" ? "إجراءات سريعة" : "Quick Actions"}
            </h2>
            <div className="space-y-3">
              {[
                {
                  href: "/employer/jobs",
                  icon: Plus,
                  label: locale === "ar" ? "نشر وظيفة جديدة" : "Post a new job",
                  desc: locale === "ar" ? "أنشئ إعلان وظيفي جديد" : "Create a new job listing",
                  color: "text-blue-600",
                  bg: "bg-blue-50",
                },
                {
                  href: "/employer/candidates",
                  icon: Users,
                  label: t("employer.viewCandidates"),
                  desc: locale === "ar" ? "راجع طلبات المتقدمين" : "Review candidate applications",
                  color: "text-teal-600",
                  bg: "bg-teal-50",
                },
                {
                  href: "/employer/company",
                  icon: Building2,
                  label: locale === "ar" ? "ملف الشركة" : "Company Profile",
                  desc: locale === "ar" ? "حدّث معلومات شركتك" : "Update your company information",
                  color: "text-purple-600",
                  bg: "bg-purple-50",
                },
              ].map((action) => (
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
                    <p className="text-sm font-semibold text-slate-900">{action.label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{action.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-slate-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">
              {locale === "ar" ? "آخر الطلبات" : "Recent Applications"}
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
                    {locale === "ar" ? "انشر وظيفة لبدء استقبال المتقدمين" : "Post a job to start receiving candidates"}
                  </p>
                  <Link href="/employer/jobs">
                    <Button variant="outline" size="sm">
                      {t("employer.postJob")}
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-teal-50">
                    <Users className="h-5 w-5 text-teal-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {applicationCount}{" "}
                        {locale === "ar" ? "طلب للمراجعة" : "application(s) to review"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {locale === "ar" ? "راجع وقيّم المتقدمين" : "Review and evaluate candidates"}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Pipeline summary */}
            <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-blue-50 to-teal-50 p-6">
              <div className="flex items-center gap-2 mb-3">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  {locale === "ar" ? "ملخص التوظيف" : "Hiring Pipeline"}
                </h3>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-lg font-bold text-slate-900">{jobCount}</p>
                  <p className="text-xs text-slate-500">{locale === "ar" ? "وظائف" : "Jobs"}</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-900">{applicationCount}</p>
                  <p className="text-xs text-slate-500">{locale === "ar" ? "طلبات" : "Applied"}</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-slate-900">{interviewCount}</p>
                  <p className="text-xs text-slate-500">{locale === "ar" ? "مقابلات" : "Interviews"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
