"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/provider";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import {
  LayoutDashboard,
  User,
  FileText,
  Briefcase,
  MessageSquare,
  Bell,
  Settings,
  LogOut,
  Building2,
  Users,
  BarChart3,
  Shield,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import type { UserRole } from "@/types/database";
import type { LucideIcon } from "lucide-react";

interface NavItem {
  labelKey: string;
  href: string;
  icon: LucideIcon;
}

const candidateNav: NavItem[] = [
  { labelKey: "nav.dashboard", href: "/candidate", icon: LayoutDashboard },
  { labelKey: "nav.profile", href: "/candidate/profile", icon: User },
  { labelKey: "nav.cv", href: "/candidate/cv", icon: FileText },
  { labelKey: "nav.jobs", href: "/candidate/jobs", icon: Briefcase },
  { labelKey: "nav.interviews", href: "/candidate/interviews", icon: MessageSquare },
  { labelKey: "nav.development", href: "/candidate/development", icon: BarChart3 },
  { labelKey: "nav.notifications", href: "/candidate/notifications", icon: Bell },
];

const employerNav: NavItem[] = [
  { labelKey: "nav.dashboard", href: "/employer", icon: LayoutDashboard },
  { labelKey: "nav.company", href: "/employer/company", icon: Building2 },
  { labelKey: "nav.jobs", href: "/employer/jobs", icon: Briefcase },
  { labelKey: "nav.candidates", href: "/employer/candidates", icon: Users },
  { labelKey: "nav.analytics", href: "/employer/analytics", icon: BarChart3 },
  { labelKey: "nav.notifications", href: "/employer/notifications", icon: Bell },
];

const adminNav: NavItem[] = [
  { labelKey: "nav.dashboard", href: "/admin", icon: LayoutDashboard },
  { labelKey: "nav.users", href: "/admin/users", icon: Users },
  { labelKey: "nav.companies", href: "/admin/companies", icon: Building2 },
  { labelKey: "nav.jobs", href: "/admin/jobs", icon: Briefcase },
  { labelKey: "nav.interviews", href: "/admin/interviews", icon: MessageSquare },
  { labelKey: "nav.settings", href: "/admin/settings", icon: Settings },
  { labelKey: "nav.security", href: "/admin/security", icon: Shield },
];

export function Sidebar({
  role,
  userName,
}: {
  role: UserRole;
  userName: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);

  const nav =
    role === "admin" ? adminNav : role === "employer" ? employerNav : candidateNav;

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-800/60">
        <Link href="/" className="text-xl font-bold gradient-text">
          {t("common.forsa")}
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {nav.map((item) => {
          const basePath = `/${role}`;
          const isActive =
            pathname === item.href ||
            (item.href !== basePath && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "bg-blue-600/90 text-white shadow-sm shadow-blue-600/20"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              )}
            >
              <item.icon className="h-[18px] w-[18px] shrink-0" />
              {t(item.labelKey)}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-800/60 p-4 space-y-3">
        <LanguageSwitcher className="text-slate-400 hover:text-white w-full justify-start" />
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-white truncate">{userName}</p>
            <p className="text-xs text-slate-500 capitalize">{role}</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-400 hover:bg-slate-800/60 hover:text-red-400 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          {t("common.logout")}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 lg:hidden rounded-xl bg-slate-900 p-2.5 text-white shadow-lg"
      >
        <Menu className="h-5 w-5" />
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
