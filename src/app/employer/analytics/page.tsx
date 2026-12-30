"use client";

import { useI18n } from "@/i18n/provider";
import { PageTransition, StaggerContainer } from "@/components/ui/page-transition";
import {
  BarChart3,
  TrendingUp,
  Users,
  Briefcase,
  Clock,
  Target,
  Eye,
  CheckCircle,
} from "lucide-react";

export default function EmployerAnalyticsPage() {
  const { locale } = useI18n();

  const stats = [
    { label: locale === "ar" ? "إجمالي المشاهدات" : "Total Views", value: "0", icon: Eye, color: "bg-blue-50 text-blue-600" },
    { label: locale === "ar" ? "معدل التقديم" : "Apply Rate", value: "0%", icon: Target, color: "bg-teal-50 text-teal-600" },
    { label: locale === "ar" ? "متوسط وقت التوظيف" : "Avg. Time to Hire", value: "—", icon: Clock, color: "bg-purple-50 text-purple-600" },
    { label: locale === "ar" ? "معدل القبول" : "Acceptance Rate", value: "0%", icon: CheckCircle, color: "bg-green-50 text-green-600" },
  ];

  return (
    <PageTransition className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "التحليلات" : "Analytics"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar" ? "تتبع أداء إعلاناتك وعملية التوظيف" : "Track your posting performance and hiring pipeline"}
        </p>
      </div>

      <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-slate-100 bg-white p-5">
            <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
              <s.icon className="h-5 w-5" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </StaggerContainer>

      {/* Pipeline chart placeholder */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            {locale === "ar" ? "مسار التوظيف" : "Hiring Pipeline"}
          </h2>
        </div>
        <div className="flex items-end justify-between gap-3 h-48 px-4">
          {[
            { label: locale === "ar" ? "تقديم" : "Applied", h: "60%", color: "bg-blue-200" },
            { label: locale === "ar" ? "فرز" : "Screened", h: "45%", color: "bg-blue-300" },
            { label: locale === "ar" ? "مقابلة" : "Interview", h: "30%", color: "bg-blue-400" },
            { label: locale === "ar" ? "عرض" : "Offered", h: "15%", color: "bg-blue-500" },
            { label: locale === "ar" ? "توظيف" : "Hired", h: "10%", color: "bg-teal-500" },
          ].map((bar) => (
            <div key={bar.label} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex items-end justify-center" style={{ height: "160px" }}>
                <div className={`w-full max-w-[48px] rounded-t-lg ${bar.color} transition-all`} style={{ height: bar.h }} />
              </div>
              <span className="text-xs text-slate-500 text-center">{bar.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top skills gap */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-4 w-4 text-amber-500" />
          <h2 className="text-sm font-semibold text-slate-900">
            {locale === "ar" ? "أبرز الفجوات المهارية" : "Top Skills Gaps"}
          </h2>
        </div>
        <p className="text-sm text-slate-400 text-center py-8">
          {locale === "ar" ? "ستظهر البيانات بعد إجراء المقابلات" : "Data will appear after interviews are conducted"}
        </p>
      </div>
    </PageTransition>
  );
}
