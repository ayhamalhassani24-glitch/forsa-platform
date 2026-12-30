"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { User, Save, Loader2 } from "lucide-react";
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

      await (supabase
        .from("profiles") as any)
        .update({ full_name: profile.full_name, phone: profile.phone })
        .eq("id", user.id);

      await (supabase
        .from("candidate_profiles") as any)
        .update({
          headline: profile.headline,
          bio: profile.bio,
          skills: profile.skills,
          experience_years: profile.experience_years,
          education: profile.education,
          linkedin_url: profile.linkedin_url,
        })
        .eq("user_id", user.id);

      toast.success("Profile saved");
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
    setProfile({
      ...profile,
      skills: profile.skills.filter((s) => s !== skill),
    });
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
          <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
          <p className="text-slate-600 mt-1">
            Complete your profile to stand out to employers.
          </p>
        </div>
        <Button onClick={handleSave} loading={saving}>
          <Save className="h-4 w-4" />
          Save
        </Button>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <User className="h-5 w-5" />
            Basic Info
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              value={profile.full_name}
              onChange={(e) =>
                setProfile({ ...profile, full_name: e.target.value })
              }
            />
            <Input
              label="Phone"
              value={profile.phone}
              onChange={(e) =>
                setProfile({ ...profile, phone: e.target.value })
              }
            />
          </div>
          <Input
            label="Headline"
            placeholder="e.g. Software Engineer with 3 years experience"
            value={profile.headline}
            onChange={(e) =>
              setProfile({ ...profile, headline: e.target.value })
            }
          />
          <Textarea
            label="Bio"
            placeholder="Tell employers about yourself..."
            value={profile.bio}
            onChange={(e) =>
              setProfile({ ...profile, bio: e.target.value })
            }
          />
          <Input
            label="Education"
            placeholder="e.g. BSc Computer Science, Sultan Qaboos University"
            value={profile.education}
            onChange={(e) =>
              setProfile({ ...profile, education: e.target.value })
            }
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Years of Experience"
              type="number"
              min={0}
              value={profile.experience_years}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  experience_years: parseInt(e.target.value) || 0,
                })
              }
            />
            <Input
              label="LinkedIn URL"
              placeholder="https://linkedin.com/in/..."
              value={profile.linkedin_url}
              onChange={(e) =>
                setProfile({ ...profile, linkedin_url: e.target.value })
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold text-slate-900">Skills</h2>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="Add a skill..."
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              className="flex-1"
            />
            <Button variant="outline" onClick={addSkill}>
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700"
              >
                {skill}
                <button
                  onClick={() => removeSkill(skill)}
                  className="ml-1 text-blue-400 hover:text-blue-700"
                >
                  ×
                </button>
              </span>
            ))}
            {profile.skills.length === 0 && (
              <p className="text-sm text-slate-400">No skills added yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
