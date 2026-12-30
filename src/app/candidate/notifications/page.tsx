"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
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
  Loader2,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  link: string | null;
  created_at: string;
}

export default function CandidateNotificationsPage() {
  const { locale } = useI18n();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50) as { data: Notification[] | null };

    setNotifications(data || []);
    setLoading(false);
  }

  async function markAllRead() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await (supabase.from("notifications") as any)
      .update({ read: true })
      .eq("user_id", user.id)
      .eq("read", false);

    setNotifications((n) => n.map((x) => ({ ...x, read: true })));
  }

  async function markRead(id: string) {
    await (supabase.from("notifications") as any)
      .update({ read: true })
      .eq("id", id);

    setNotifications((n) => n.map((x) => x.id === id ? { ...x, read: true } : x));
  }

  const iconMap: Record<string, typeof Bell> = {
    application: Briefcase,
    interview: MessageSquare,
    result: Star,
    system: Bell,
    info: Bell,
  };
  const colorMap: Record<string, string> = {
    application: "bg-blue-50 text-blue-600",
    interview: "bg-teal-50 text-teal-600",
    result: "bg-amber-50 text-amber-600",
    system: "bg-slate-50 text-slate-600",
    info: "bg-slate-50 text-slate-600",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <PageTransition className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {locale === "ar" ? "الإشعارات" : "Notifications"}
            {unreadCount > 0 && (
              <span className="ml-2 text-sm font-medium text-blue-600">({unreadCount})</span>
            )}
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            {locale === "ar" ? "تابع آخر التحديثات والأنشطة" : "Stay updated on your activity"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead}>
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
            const Icon = iconMap[n.type] || Bell;
            const color = colorMap[n.type] || colorMap.system;
            return (
              <button
                key={n.id}
                onClick={() => !n.read && markRead(n.id)}
                className={`w-full text-left rounded-2xl border p-4 flex items-start gap-3 transition-all ${
                  n.read ? "border-slate-100 bg-white" : "border-blue-100 bg-blue-50/20"
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${n.read ? "text-slate-700" : "font-medium text-slate-900"}`}>{n.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                  <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                    <Clock className="h-3 w-3" />{formatDate(n.created_at)}
                  </p>
                </div>
                {!n.read && <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-2" />}
              </button>
            );
          })}
        </StaggerContainer>
      )}
    </PageTransition>
  );
}
