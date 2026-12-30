"use client";

import { useI18n } from "@/i18n/provider";
import { PageTransition } from "@/components/ui/page-transition";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Lock,
  Key,
  Eye,
  AlertTriangle,
  CheckCircle,
  FileCheck,
} from "lucide-react";

export default function AdminSecurityPage() {
  const { locale } = useI18n();

  const checks = [
    {
      label: locale === "ar" ? "مصادقة Supabase" : "Supabase Auth",
      status: "configured",
      icon: Key,
    },
    {
      label: locale === "ar" ? "أمان مستوى الصفوف (RLS)" : "Row Level Security (RLS)",
      status: "pending",
      icon: Lock,
    },
    {
      label: locale === "ar" ? "تشفير البيانات" : "Data Encryption",
      status: "pending",
      icon: Shield,
    },
    {
      label: locale === "ar" ? "سياسة الخصوصية" : "Privacy Policy",
      status: "not_started",
      icon: FileCheck,
    },
    {
      label: locale === "ar" ? "تسجيل الأنشطة" : "Audit Logging",
      status: "not_started",
      icon: Eye,
    },
  ];

  const statusConfig: Record<string, { badge: "success" | "warning" | "danger"; label: string; labelAr: string }> = {
    configured: { badge: "success", label: "Configured", labelAr: "مهيأ" },
    pending: { badge: "warning", label: "Pending", labelAr: "قيد الإعداد" },
    not_started: { badge: "danger", label: "Not Started", labelAr: "لم يبدأ" },
  };

  return (
    <PageTransition className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "الأمان" : "Security"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar" ? "حالة الأمان وحماية البيانات" : "Security status and data protection"}
        </p>
      </div>

      {/* Security notice */}
      <div className="rounded-2xl border border-amber-100 bg-amber-50/30 p-5">
        <div className="flex gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-slate-900 mb-1">
              {locale === "ar" ? "تنبيه: الأمان قيد الإعداد" : "Notice: Security setup in progress"}
            </p>
            <p className="text-slate-600">
              {locale === "ar"
                ? "حماية البيانات ضرورية قبل التجربة مع مستخدمين حقيقيين. يجب استكمال جميع العناصر أدناه."
                : "Data protection is required before testing with real users. All items below must be completed."}
            </p>
          </div>
        </div>
      </div>

      {/* Checklist */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6">
        <div className="flex items-center gap-2 mb-5">
          <Shield className="h-4 w-4 text-blue-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            {locale === "ar" ? "قائمة الأمان" : "Security Checklist"}
          </h2>
        </div>
        <div className="space-y-3">
          {checks.map((check) => {
            const config = statusConfig[check.status];
            return (
              <div
                key={check.label}
                className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50/50 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center">
                    <check.icon className="h-4 w-4 text-slate-600" />
                  </div>
                  <span className="text-sm font-medium text-slate-900">{check.label}</span>
                </div>
                <Badge variant={config.badge}>
                  {check.status === "configured" && <CheckCircle className="h-3 w-3" />}
                  {locale === "ar" ? config.labelAr : config.label}
                </Badge>
              </div>
            );
          })}
        </div>
      </div>
    </PageTransition>
  );
}
