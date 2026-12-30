import { createServerSupabase } from "@/lib/supabase/server";
import { AdminCompaniesClient } from "./client";

export const dynamic = "force-dynamic";

export default async function AdminCompaniesPage() {
  const supabase = await createServerSupabase();
  const { data } = (await supabase
    .from("companies")
    .select("id, name, industry, size, created_at, owner:profiles!companies_owner_id_fkey(full_name)")
    .order("created_at", { ascending: false })
    .limit(100)) as { data: any[] | null };

  return <AdminCompaniesClient companies={data || []} />;
}
