"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/provider";
import { PageTransition, StaggerContainer } from "@/components/ui/page-transition";
import { Button } from "@/components/ui/button";
import {
  Bell,
  BellOff,
  Briefcase,
  MessageSquare,
  CheckCircle,
  Star,
  Clock,
  Trash2,
} from "lucide-react";

interface Notification {
  id: string;
  type: "application" | "interview" | "result" | "system";
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export default function CandidateNotificationsPage() {
  const { locale } = useI18n();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const iconMap = {
    application: Briefcase,
    interview: MessageSquare,
    result: Star,
    system: Bell,
  };
  const colorMap = {
    application: "bg-blue-50 text-blue-600",
    interview: "bg-teal-50 text-teal-600",
    result: "bg-amber-50 text-amber-600",
    system: "bg-slate-50 text-slate-600",
  };

  return (
    <PageTransition className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {locale === "ar" ? "الإشعارات" : "Notifications"}
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            {locale === "ar" ? "تابع آخر التحديثات والأنشطة" : "Stay updated on your activity"}
          </p>
        </div>
        {notifications.length > 0 && (
          <Button variant="outline" size="sm" onClick={() => setNotifications((n) => n.map((x) => ({ ...x, read: true })))}>
            <CheckCircle className="h-3.5 w-3.5" />
            {locale === "ar" ? "قراءة الكل" : "Mark all read"}
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mx-auto mb-4 shadow-sm">
            <BellOff className="h-7 w-7 text-slate-300" />
          </div>
          <h3 className="font-semibold text-slate-900 mb-1">
            {locale === "ar" ? "لا توجد إشعارات" : "No notifications yet"}
          </h3>
          <p className="text-sm text-slate-500">
            {locale === "ar" ? "ستظهر الإشعارات هنا عند وجود تحديثات" : "Notifications will appear here when there are updates"}
          </p>
        </div>
      ) : (
        <StaggerContainer className="space-y-2">
          {notifications.map((n) => {
            const Icon = iconMap[n.type];
            return (
              <div
                key={n.id}
                className={`rounded-2xl border p-4 flex items-start gap-3 transition-all ${
                  n.read ? "border-slate-100 bg-white" : "border-blue-100 bg-blue-50/20"
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${colorMap[n.type]}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${n.read ? "text-slate-700" : "font-medium text-slate-900"}`}>{n.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{n.body}</p>
                  <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                    <Clock className="h-3 w-3" />{n.createdAt}
                  </p>
                </div>
                {!n.read && <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-2" />}
              </div>
            );
          })}
        </StaggerContainer>
      )}
    </PageTransition>
  );
}
