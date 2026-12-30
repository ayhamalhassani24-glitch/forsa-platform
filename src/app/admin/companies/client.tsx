"use client";

import { useI18n } from "@/i18n/provider";
import { PageTransition } from "@/components/ui/page-transition";
import { Badge } from "@/components/ui/badge";
import { Building2 } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface CompanyRow {
  id: string;
  name: string;
  industry: string | null;
  size: string | null;
  created_at: string;
  owner: { full_name: string } | null;
}

export function AdminCompaniesClient({ companies }: { companies: CompanyRow[] }) {
  const { locale } = useI18n();

  return (
    <PageTransition className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {locale === "ar" ? "الشركات" : "Companies"}
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          {locale === "ar" ? "إدارة الشركات المسجلة" : "Manage registered companies"}
        </p>
      </div>

      <p className="text-xs text-slate-400">{companies.length} {locale === "ar" ? "شركة" : "company(ies)"}</p>

      {companies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
          <Building2 className="h-7 w-7 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500">{locale === "ar" ? "لا توجد شركات" : "No companies registered"}</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-100 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "الشركة" : "Company"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "القطاع" : "Industry"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "الحجم" : "Size"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "المالك" : "Owner"}</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500">{locale === "ar" ? "التسجيل" : "Registered"}</th>
                </tr>
              </thead>
              <tbody>
                {companies.map((c) => (
                  <tr key={c.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center">
                          <Building2 className="h-4 w-4 text-teal-600" />
                        </div>
                        <span className="font-medium text-slate-900">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{c.industry || "—"}</td>
                    <td className="px-5 py-3"><Badge>{c.size || "—"}</Badge></td>
                    <td className="px-5 py-3 text-slate-600">{c.owner?.full_name || "—"}</td>
                    <td className="px-5 py-3 text-slate-500 text-xs">{formatDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </PageTransition>
  );
}
