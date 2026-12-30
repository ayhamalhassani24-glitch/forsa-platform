"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { useI18n } from "@/i18n/provider";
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
  { value: "1-10", label: "1-10" },
  { value: "11-50", label: "11-50" },
  { value: "51-200", label: "51-200" },
  { value: "201-500", label: "201-500" },
  { value: "500+", label: "500+" },
];

export default function CompanyPage() {
  const { t, locale } = useI18n();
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
      toast.error(locale === "ar" ? "اسم الشركة مطلوب" : "Company name is required");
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
        toast.success(locale === "ar" ? "تم إنشاء ملف الشركة" : "Company profile created!");
      } else {
        const { error } = await (supabase.from("companies") as any)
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
        toast.success(locale === "ar" ? "تم تحديث ملف الشركة" : "Company profile updated");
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

  const initials = company.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-teal-200">
            {initials || <Building2 className="h-7 w-7" />}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {isNew
                ? locale === "ar"
                  ? "إعداد الشركة"
                  : "Set Up Company"
                : locale === "ar"
                  ? "ملف الشركة"
                  : "Company Profile"}
            </h1>
            <p className="text-slate-500 mt-0.5 text-sm">
              {isNew
                ? locale === "ar"
                  ? "أنشئ ملف شركتك للبدء بنشر الوظائف"
                  : "Create your company profile to start posting jobs"
                : locale === "ar"
                  ? "إدارة معلومات شركتك"
                  : "Manage your company information"}
            </p>
          </div>
        </div>
        <Button onClick={handleSave} loading={saving}>
          <Save className="h-4 w-4" />
          {isNew ? (locale === "ar" ? "إنشاء" : "Create") : t("common.save")}
        </Button>
      </div>

      {/* Company Details */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 text-slate-900 mb-1">
          <Building2 className="h-5 w-5 text-teal-600" />
          <h2 className="text-base font-semibold">
            {locale === "ar" ? "تفاصيل الشركة" : "Company Details"}
          </h2>
        </div>
        <Input
          label={locale === "ar" ? "اسم الشركة *" : "Company Name *"}
          value={company.name}
          onChange={(e) => setCompany({ ...company, name: e.target.value })}
          placeholder={locale === "ar" ? "مثال: شركة عمان للتقنية" : "e.g. Oman Technologies LLC"}
        />
        <Textarea
          label={locale === "ar" ? "الوصف" : "Description"}
          value={company.description}
          onChange={(e) => setCompany({ ...company, description: e.target.value })}
          placeholder={locale === "ar" ? "أخبر المتقدمين عن شركتك..." : "Tell candidates about your company..."}
        />
      </div>

      {/* Industry & Size */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 text-slate-900 mb-1">
          <Globe className="h-5 w-5 text-blue-600" />
          <h2 className="text-base font-semibold">
            {locale === "ar" ? "القطاع والحجم" : "Industry & Size"}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label={locale === "ar" ? "القطاع" : "Industry"}
            options={industries}
            placeholder={locale === "ar" ? "اختر القطاع" : "Select industry"}
            value={company.industry}
            onChange={(e) => setCompany({ ...company, industry: e.target.value })}
          />
          <Select
            label={locale === "ar" ? "حجم الشركة" : "Company Size"}
            options={companySizes}
            placeholder={locale === "ar" ? "اختر الحجم" : "Select size"}
            value={company.size}
            onChange={(e) => setCompany({ ...company, size: e.target.value })}
          />
        </div>
      </div>

      {/* Location & Web */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 text-slate-900 mb-1">
          <MapPin className="h-5 w-5 text-green-600" />
          <h2 className="text-base font-semibold">
            {locale === "ar" ? "الموقع والتواصل" : "Location & Contact"}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={locale === "ar" ? "الموقع" : "Location"}
            value={company.location}
            onChange={(e) => setCompany({ ...company, location: e.target.value })}
            placeholder={locale === "ar" ? "مثال: مسقط، عمان" : "e.g. Muscat, Oman"}
          />
          <Input
            label={locale === "ar" ? "الموقع الإلكتروني" : "Website"}
            value={company.website}
            onChange={(e) => setCompany({ ...company, website: e.target.value })}
            placeholder="https://..."
          />
        </div>
      </div>
    </div>
  );
}
