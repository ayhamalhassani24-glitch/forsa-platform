"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/provider";
import { PageTransition } from "@/components/ui/page-transition";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Users, Shield, User, Briefcase } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface UserRow {
  id: string;
  full_name: string;
  email: string;
  role: string;
  created_at: string;
}

const roleBadge: Record<string, "default" | "info" | "success" | "warning"> = {
  candidate: "info",
  employer: "success",
  admin: "warning",
};
const roleIcon: Record<string, typeof User> = {
  candidate: User,
  employer: Briefcase,
  admin: Shield,
};

export function AdminUsersClient({ users }: { users: UserRow[] }) {
  const { locale } = useI18n();
  const [search, setSearch] = useState("");

  const filtered = users.filter(
    (u) =>
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageTransition className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "المستخدمون" : "Users"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar" ? "إدارة مستخدمي المنصة" : "Manage platform users"}
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder={locale === "ar" ? "ابحث بالاسم أو البريد..." : "Search by name or email..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 h-11 rounded-xl"
        />
      </div>

      <p className="text-xs text-slate-400">{filtered.length} {locale === "ar" ? "مستخدم" : "user(s)"}</p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
          <Users className="h-7 w-7 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">{locale === "ar" ? "لا يوجد مستخدمون" : "No users found"}</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "المستخدم" : "User"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "البريد" : "Email"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "الدور" : "Role"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "التسجيل" : "Joined"}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const RoleIcon = roleIcon[u.role] || User;
                  return (
                    <tr key={u.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center text-white text-xs font-semibold">
                            {(u.full_name || "?")[0].toUpperCase()}
                          </div>
                          <span className="font-medium text-slate-900">{u.full_name || "—"}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{u.email}</td>
                      <td className="px-5 py-3">
                        <Badge variant={roleBadge[u.role] || "default"}>
                          <RoleIcon className="h-3 w-3" />
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-slate-500 text-xs">{formatDate(u.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
