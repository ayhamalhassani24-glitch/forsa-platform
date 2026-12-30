"use client";

import { useI18n } from "@/i18n/provider";
import { PageTransition, StaggerContainer } from "@/components/ui/page-transition";
import {
  Users,
  Building2,
  Briefcase,
  MessageSquare,
  Shield,
  Activity,
} from "lucide-react";

interface Props {
  stats: {
    users: number;
    companies: number;
    jobs: number;
    interviews: number;
  };
}

export function AdminDashboardClient({ stats }: Props) {
  const { locale } = useI18n();

  const statCards = [
    {
      label: locale === "ar" ? "المستخدمون" : "Total Users",
      value: stats.users,
      icon: Users,
      gradient: "from-blue-500 to-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: locale === "ar" ? "الشركات" : "Companies",
      value: stats.companies,
      icon: Building2,
      gradient: "from-teal-500 to-teal-600",
      bg: "bg-teal-50",
    },
    {
      label: locale === "ar" ? "الوظائف" : "Jobs",
      value: stats.jobs,
      icon: Briefcase,
      gradient: "from-purple-500 to-purple-600",
      bg: "bg-purple-50",
    },
    {
      label: locale === "ar" ? "المقابلات" : "Interviews",
      value: stats.interviews,
      icon: MessageSquare,
      gradient: "from-green-500 to-green-600",
      bg: "bg-green-50",
    },
  ];

  return (
    <PageTransition className="space-y-8 max-w-5xl">
      <div>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
            <Shield className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {locale === "ar" ? "لوحة الإدارة" : "Admin Dashboard"}
            </h1>
            <p className="text-slate-500 text-sm">
              {locale === "ar" ? "نظرة عامة على المنصة وإدارتها" : "Platform overview and management"}
            </p>
          </div>
        </div>
      </div>

      <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-100 bg-white p-5 hover:shadow-sm transition-all"
          >
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 rounded-xl ${stat.bg} flex items-center justify-center`}>
                <stat.icon className={`h-5 w-5 bg-gradient-to-br ${stat.gradient} bg-clip-text`} style={{ color: `var(--tw-gradient-from)` }} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900 stat-number">
                  {stat.value}
                </p>
                <p className="text-xs text-slate-500">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </StaggerContainer>

      {/* Activity placeholder */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="h-4 w-4 text-slate-400" />
          <h2 className="text-sm font-semibold text-slate-900">
            {locale === "ar" ? "النشاط الأخير" : "Recent Activity"}
          </h2>
        </div>
        <div className="text-center py-8">
          <p className="text-sm text-slate-400">
            {locale === "ar" ? "سيظهر نشاط المنصة هنا" : "Platform activity will appear here"}
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
