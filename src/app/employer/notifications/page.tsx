"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/provider";
import { PageTransition } from "@/components/ui/page-transition";
import { Button } from "@/components/ui/button";
import { Bell, BellOff, Users, Briefcase, CheckCircle, Clock } from "lucide-react";

export default function EmployerNotificationsPage() {
  const { locale } = useI18n();

  return (
    <PageTransition className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "الإشعارات" : "Notifications"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar" ? "تابع آخر التحديثات والطلبات" : "Stay updated on applications and activity"}
        </p>
      </div>

      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mx-auto mb-4 shadow-sm">
          <BellOff className="h-7 w-7 text-slate-300" />
        </div>
        <h3 className="font-semibold text-slate-900 mb-1">
          {locale === "ar" ? "لا توجد إشعارات" : "No notifications yet"}
        </h3>
        <p className="text-sm text-slate-500">
          {locale === "ar" ? "ستظهر الإشعارات هنا عند تقديم مرشحين لوظائفك" : "Notifications will appear here when candidates apply to your jobs"}
        </p>
      </div>
    </PageTransition>
  );
}
