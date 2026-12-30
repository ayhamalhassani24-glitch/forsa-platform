import { createServerSupabase } from "@/lib/supabase/server";
import { AdminUsersClient } from "./client";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const supabase = await createServerSupabase();
  const { data } = (await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .order("created_at", { ascending: false })
    .limit(100)) as { data: any[] | null };

  return <AdminUsersClient users={data || []} />;
}
