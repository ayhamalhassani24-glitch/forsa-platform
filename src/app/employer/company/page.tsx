"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Building2, Save, Loader2, Globe, MapPin } from "lucide-react";
import { toast } from "sonner";

interface Company {
  id?: string;
  name: string;
  description: string;
  industry: string;
  size: string;
  website: string;
  location: string;
  logo_url: string;
}

const industries = [
  { value: "technology", label: "Technology" },
  { value: "finance", label: "Finance & Banking" },
  { value: "oil_gas", label: "Oil & Gas" },
  { value: "healthcare", label: "Healthcare" },
  { value: "education", label: "Education" },
  { value: "retail", label: "Retail" },
  { value: "construction", label: "Construction" },
  { value: "government", label: "Government" },
  { value: "telecom", label: "Telecommunications" },
  { value: "hospitality", label: "Hospitality & Tourism" },
  { value: "other", label: "Other" },
];

const companySizes = [
  { value: "1-10", label: "1-10 employees" },
  { value: "11-50", label: "11-50 employees" },
  { value: "51-200", label: "51-200 employees" },
  { value: "201-500", label: "201-500 employees" },
  { value: "500+", label: "500+ employees" },
];

export default function CompanyPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [company, setCompany] = useState<Company>({
    name: "",
    description: "",
    industry: "",
    size: "",
    website: "",
    location: "",
    logo_url: "",
  });

  const supabase = createClient();

  useEffect(() => {
    loadCompany();
  }, []);

  async function loadCompany() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = (await supabase
      .from("companies")
      .select("*")
      .eq("owner_id", user.id)
      .single()) as { data: Company | null };

    if (data) {
      setCompany(data);
    } else {
      setIsNew(true);
    }
    setLoading(false);
  }

  async function handleSave() {
    if (!company.name.trim()) {
      toast.error("Company name is required");
      return;
    }
    setSaving(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      if (isNew) {
        const { error } = await (supabase.from("companies") as any).insert({
          owner_id: user.id,
          name: company.name,
          description: company.description,
          industry: company.industry,
          size: company.size,
          website: company.website,
          location: company.location,
        });
        if (error) throw error;
        setIsNew(false);
        toast.success("Company profile created!");
      } else {
        const { error } = await (supabase
          .from("companies") as any)
          .update({
            name: company.name,
            description: company.description,
            industry: company.industry,
            size: company.size,
            website: company.website,
            location: company.location,
          })
          .eq("owner_id", user.id);
        if (error) throw error;
        toast.success("Company profile updated");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isNew ? "Set Up Company" : "Company Profile"}
          </h1>
          <p className="text-slate-600 mt-1">
            {isNew
              ? "Create your company profile to start posting jobs."
              : "Manage your company information."}
          </p>
        </div>
        <Button onClick={handleSave} loading={saving}>
          <Save className="h-4 w-4" />
          {isNew ? "Create" : "Save"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Company Details
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            label="Company Name *"
            value={company.name}
            onChange={(e) => setCompany({ ...company, name: e.target.value })}
            placeholder="e.g. Oman Technologies LLC"
          />
          <Textarea
            label="Description"
            value={company.description}
            onChange={(e) =>
              setCompany({ ...company, description: e.target.value })
            }
            placeholder="Tell candidates about your company..."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Industry"
              options={industries}
              placeholder="Select industry"
              value={company.industry}
              onChange={(e) =>
                setCompany({ ...company, industry: e.target.value })
              }
            />
            <Select
              label="Company Size"
              options={companySizes}
              placeholder="Select size"
              value={company.size}
              onChange={(e) =>
                setCompany({ ...company, size: e.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Location"
              value={company.location}
              onChange={(e) =>
                setCompany({ ...company, location: e.target.value })
              }
              placeholder="e.g. Muscat, Oman"
            />
            <Input
              label="Website"
              value={company.website}
              onChange={(e) =>
                setCompany({ ...company, website: e.target.value })
              }
              placeholder="https://..."
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
