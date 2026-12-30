import { createServerSupabase } from "@/lib/supabase/server";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Building2, Briefcase, MessageSquare } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const supabase = await createServerSupabase();

  const { count: userCount } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });

  const { count: companyCount } = await supabase
    .from("companies")
    .select("*", { count: "exact", head: true });

  const { count: jobCount } = await supabase
    .from("jobs")
    .select("*", { count: "exact", head: true });

  const { count: interviewCount } = await supabase
    .from("interviews")
    .select("*", { count: "exact", head: true });

  const stats = [
    {
      label: "Total Users",
      value: userCount || 0,
      icon: Users,
      color: "text-blue-600 bg-blue-100",
    },
    {
      label: "Companies",
      value: companyCount || 0,
      icon: Building2,
      color: "text-teal-600 bg-teal-100",
    },
    {
      label: "Jobs",
      value: jobCount || 0,
      icon: Briefcase,
      color: "text-purple-600 bg-purple-100",
    },
    {
      label: "Interviews",
      value: interviewCount || 0,
      icon: MessageSquare,
      color: "text-green-600 bg-green-100",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-600 mt-1">Platform overview and management.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div
                  className={`h-10 w-10 rounded-lg flex items-center justify-center ${stat.color}`}
                >
                  <stat.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">
                    {stat.value}
                  </p>
                  <p className="text-xs text-slate-500">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
