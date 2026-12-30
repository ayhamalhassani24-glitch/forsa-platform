"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/i18n/provider";
import {
  User,
  Save,
  Loader2,
  GraduationCap,
  Briefcase,
  Link as LinkIcon,
  Phone,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface Profile {
  full_name: string;
  phone: string;
  headline: string;
  bio: string;
  skills: string[];
  experience_years: number;
  education: string;
  linkedin_url: string;
}

export default function ProfilePage() {
  const { t, locale } = useI18n();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<Profile>({
    full_name: "",
    phone: "",
    headline: "",
    bio: "",
    skills: [],
    experience_years: 0,
    education: "",
    linkedin_url: "",
  });
  const [skillInput, setSkillInput] = useState("");

  const supabase = createClient();

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: p } = (await supabase
      .from("profiles")
      .select("full_name, phone")
      .eq("id", user.id)
      .single()) as { data: { full_name: string; phone: string } | null };

    const { data: cp } = (await supabase
      .from("candidate_profiles")
      .select("headline, bio, skills, experience_years, education, linkedin_url")
      .eq("user_id", user.id)
      .single()) as {
      data: {
        headline: string | null;
        bio: string | null;
        skills: string[] | null;
        experience_years: number | null;
        education: string | null;
        linkedin_url: string | null;
      } | null;
    };

    setProfile({
      full_name: p?.full_name || "",
      phone: p?.phone || "",
      headline: cp?.headline || "",
      bio: cp?.bio || "",
      skills: cp?.skills || [],
      experience_years: cp?.experience_years || 0,
      education: cp?.education || "",
      linkedin_url: cp?.linkedin_url || "",
    });
    setLoading(false);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      await (supabase.from("profiles") as any)
        .update({ full_name: profile.full_name, phone: profile.phone })
        .eq("id", user.id);

      await (supabase.from("candidate_profiles") as any)
        .update({
          headline: profile.headline,
          bio: profile.bio,
          skills: profile.skills,
          experience_years: profile.experience_years,
          education: profile.education,
          linkedin_url: profile.linkedin_url,
        })
        .eq("user_id", user.id);

      toast.success(locale === "ar" ? "تم حفظ الملف الشخصي" : "Profile saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  function addSkill() {
    const s = skillInput.trim();
    if (s && !profile.skills.includes(s)) {
      setProfile({ ...profile, skills: [...profile.skills, s] });
      setSkillInput("");
    }
  }

  function removeSkill(skill: string) {
    setProfile({ ...profile, skills: profile.skills.filter((s) => s !== skill) });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const initials = profile.full_name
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
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-blue-200">
            {initials || <User className="h-7 w-7" />}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {locale === "ar" ? "ملفي الشخصي" : "My Profile"}
            </h1>
            <p className="text-slate-500 mt-0.5 text-sm">
              {locale === "ar"
                ? "أكمل ملفك الشخصي لتبرز أمام أصحاب العمل"
                : "Complete your profile to stand out to employers"}
            </p>
          </div>
        </div>
        <Button onClick={handleSave} loading={saving}>
          <Save className="h-4 w-4" />
          {t("common.save")}
        </Button>
      </div>

      {/* Basic Info */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 text-slate-900 mb-1">
          <User className="h-5 w-5 text-blue-600" />
          <h2 className="text-base font-semibold">
            {locale === "ar" ? "المعلومات الأساسية" : "Basic Information"}
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={t("auth.fullName")}
            value={profile.full_name}
            onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
          />
          <Input
            label={locale === "ar" ? "الهاتف" : "Phone"}
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
          />
        </div>
        <Input
          label={locale === "ar" ? "العنوان المهني" : "Headline"}
          placeholder={
            locale === "ar"
              ? "مثال: مهندس برمجيات بخبرة 3 سنوات"
              : "e.g. Software Engineer with 3 years experience"
          }
          value={profile.headline}
          onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
        />
        <Textarea
          label={locale === "ar" ? "نبذة" : "Bio"}
          placeholder={
            locale === "ar"
              ? "حدّث أصحاب العمل عن نفسك..."
              : "Tell employers about yourself..."
          }
          value={profile.bio}
          onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
        />
      </div>

      {/* Education & Experience */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-5">
        <div className="flex items-center gap-2 text-slate-900 mb-1">
          <GraduationCap className="h-5 w-5 text-teal-600" />
          <h2 className="text-base font-semibold">
            {locale === "ar" ? "التعليم والخبرة" : "Education & Experience"}
          </h2>
        </div>
        <Input
          label={locale === "ar" ? "التعليم" : "Education"}
          placeholder={
            locale === "ar"
              ? "مثال: بكالوريوس علوم الحاسب، جامعة السلطان قابوس"
              : "e.g. BSc Computer Science, Sultan Qaboos University"
          }
          value={profile.education}
          onChange={(e) => setProfile({ ...profile, education: e.target.value })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={locale === "ar" ? "سنوات الخبرة" : "Years of Experience"}
            type="number"
            min={0}
            value={profile.experience_years}
            onChange={(e) =>
              setProfile({ ...profile, experience_years: parseInt(e.target.value) || 0 })
            }
          />
          <Input
            label="LinkedIn"
            placeholder="https://linkedin.com/in/..."
            value={profile.linkedin_url}
            onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })}
          />
        </div>
      </div>

      {/* Skills */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2 text-slate-900 mb-1">
          <Sparkles className="h-5 w-5 text-purple-600" />
          <h2 className="text-base font-semibold">
            {t("candidate.skills")}
          </h2>
        </div>
        <div className="flex gap-2">
          <Input
            placeholder={locale === "ar" ? "أضف مهارة..." : "Add a skill..."}
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
            className="flex-1"
          />
          <Button variant="outline" onClick={addSkill}>
            {locale === "ar" ? "أضف" : "Add"}
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {profile.skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700 border border-blue-100"
            >
              {skill}
              <button
                onClick={() => removeSkill(skill)}
                className="text-blue-400 hover:text-blue-700 transition"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
          {profile.skills.length === 0 && (
            <p className="text-sm text-slate-400">
              {locale === "ar" ? "لم تُضف مهارات بعد." : "No skills added yet."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
