"use client";

import { useI18n } from "@/i18n/provider";
import { PageTransition } from "@/components/ui/page-transition";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Settings,
  Globe,
  Bell,
  Mail,
  Database,
  Palette,
} from "lucide-react";

export default function AdminSettingsPage() {
  const { locale } = useI18n();

  const sections = [
    {
      title: locale === "ar" ? "إعدادات عامة" : "General Settings",
      icon: Globe,
      color: "bg-blue-50 text-blue-600",
      items: [
        { label: locale === "ar" ? "اسم المنصة" : "Platform Name", value: "Forsa" },
        { label: locale === "ar" ? "اللغة الافتراضية" : "Default Language", value: "English" },
        { label: locale === "ar" ? "المنطقة الزمنية" : "Timezone", value: "Asia/Muscat (GMT+4)" },
      ],
    },
    {
      title: locale === "ar" ? "الإشعارات" : "Notifications",
      icon: Bell,
      color: "bg-amber-50 text-amber-600",
      items: [
        { label: locale === "ar" ? "إشعارات البريد" : "Email Notifications", value: locale === "ar" ? "مفعل" : "Enabled" },
        { label: locale === "ar" ? "ملخص يومي" : "Daily Digest", value: locale === "ar" ? "معطل" : "Disabled" },
      ],
    },
    {
      title: locale === "ar" ? "البريد الإلكتروني" : "Email",
      icon: Mail,
      color: "bg-green-50 text-green-600",
      items: [
        { label: locale === "ar" ? "مزود البريد" : "Email Provider", value: locale === "ar" ? "غير مهيأ" : "Not configured" },
        { label: locale === "ar" ? "عنوان المرسل" : "From Address", value: "noreply@forsa.om" },
      ],
    },
  ];

  return (
    <PageTransition className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "الإعدادات" : "Settings"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar" ? "إعدادات المنصة والتكوين" : "Platform configuration and preferences"}
        </p>
      </div>

      {sections.map((section) => (
        <div key={section.title} className="rounded-2xl border border-slate-100 bg-white p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className={`w-8 h-8 rounded-lg ${section.color} flex items-center justify-center`}>
              <section.icon className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-semibold text-slate-900">{section.title}</h2>
          </div>
          <div className="space-y-4">
            {section.items.map((item) => (
              <div key={item.label} className="flex items-center justify-between">
                <span className="text-sm text-slate-600">{item.label}</span>
                <span className="text-sm font-medium text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </PageTransition>
  );
}
