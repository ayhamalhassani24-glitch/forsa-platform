import { createServerSupabase } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Sidebar } from "./sidebar";
import type { UserRole } from "@/types/database";

export async function DashboardShell({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole: UserRole;
}) {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single() as { data: { full_name: string; role: string } | null };

  if (!profile || profile.role !== requiredRole) {
    redirect("/");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar role={requiredRole} userName={profile.full_name} />
      <main className="flex-1 overflow-y-auto">
        <div className="p-4 sm:p-6 lg:p-8 pt-16 lg:pt-6">{children}</div>
      </main>
    </div>
  );
}
