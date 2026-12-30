"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/i18n/provider";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/database";
import { UserPlus, Eye, EyeOff, Briefcase, User, ArrowLeft, Sparkles } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const [role, setRole] = useState<UserRole>("candidate");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (password.length < 8) {
      setError(locale === "ar" ? "كلمة المرور يجب أن تكون 8 أحرف على الأقل" : "Password must be at least 8 characters");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    const dashboardPath = role === "employer" ? "/employer" : "/candidate";
    router.push(dashboardPath);
    router.refresh();
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 -left-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-72 h-72 bg-teal-500/20 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-16">
          <Link href="/" className="text-3xl font-bold text-white mb-8">
            {t("common.forsa")} <span className="text-blue-300">فرصة</span>
          </Link>
          <h2 className="text-2xl font-semibold text-white mb-4">
            {locale === "ar" ? "ابدأ رحلتك المهنية" : "Start your career journey"}
          </h2>
          <p className="text-blue-200 text-lg leading-relaxed max-w-md">
            {locale === "ar"
              ? "سواء كنت باحثًا عن عمل أو صاحب شركة، فرصة تساعدك."
              : "Whether you're a job seeker or an employer, Forsa helps you."}
          </p>
          <div className="mt-10 flex items-center gap-3 text-sm text-blue-300">
            <Sparkles className="h-4 w-4" />
            {locale === "ar" ? "مدعوم بالذكاء الاصطناعي" : "Powered by AI"}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12 bg-gradient-to-br from-slate-50 via-white to-blue-50">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-between mb-8">
            <Link href="/" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 transition">
              <ArrowLeft className="h-4 w-4" />
              {locale === "ar" ? "الرئيسية" : "Home"}
            </Link>
            <LanguageSwitcher />
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">{t("auth.registerTitle")}</h1>
            <p className="mt-2 text-slate-500">{t("auth.registerSubtitle")}</p>
          </div>

          {/* Role picker */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 mb-3">
              {t("auth.iAmA")}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("candidate")}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-sm font-medium transition-all",
                  role === "candidate"
                    ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm shadow-blue-100"
                    : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                )}
              >
                <User className="h-5 w-5" />
                {t("auth.jobSeeker")}
              </button>
              <button
                type="button"
                onClick={() => setRole("employer")}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-sm font-medium transition-all",
                  role === "employer"
                    ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm shadow-blue-100"
                    : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                )}
              >
                <Briefcase className="h-5 w-5" />
                {t("auth.employer")}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-100 p-4 text-sm text-red-700">{error}</div>
            )}

            <Input
              id="fullName"
              label={t("auth.fullName")}
              type="text"
              placeholder={locale === "ar" ? "الاسم الكامل" : "Your full name"}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />

            <Input
              id="email"
              label={t("auth.email")}
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="relative">
              <Input
                id="password"
                label={t("auth.password")}
                type={showPassword ? "text" : "password"}
                placeholder={locale === "ar" ? "8 أحرف على الأقل" : "Min 8 characters"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-[34px] text-slate-400 hover:text-slate-600 transition"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <Button type="submit" loading={loading} className="w-full h-11 text-sm">
              <UserPlus className="h-4 w-4" />
              {t("auth.createAccount")}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            {t("auth.hasAccount")}{" "}
            <Link href="/auth/login" className="font-medium text-blue-600 hover:text-blue-700 transition">
              {t("auth.signIn")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
