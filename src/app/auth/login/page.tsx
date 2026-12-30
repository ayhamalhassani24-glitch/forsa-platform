"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/i18n/provider";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { LogIn, Eye, EyeOff, ArrowLeft, Sparkles } from "lucide-react";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const { t, locale } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single() as { data: { role: string } | null };

      const role = profile?.role || "candidate";
      const dashboardPath =
        role === "admin"
          ? "/admin"
          : role === "employer"
            ? "/employer"
            : "/candidate";

      router.push(redirect || dashboardPath);
      router.refresh();
    }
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
            {locale === "ar" ? "استعداد أفضل للمقابلة" : "Better interview preparation"}
          </h2>
          <p className="text-blue-200 text-lg leading-relaxed max-w-md">
            {locale === "ar"
              ? "تقييم أوضح للتوظيف. منصة عمانية تعمل بالذكاء الاصطناعي."
              : "Clearer hiring evaluation. An Omani AI-powered platform."}
          </p>
          <div className="mt-10 flex items-center gap-3 text-sm text-blue-300">
            <Sparkles className="h-4 w-4" />
            {locale === "ar" ? "مدعوم بالذكاء الاصطناعي" : "Powered by AI"}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 bg-gradient-to-br from-slate-50 via-white to-blue-50">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-between mb-8">
            <Link href="/" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 transition">
              <ArrowLeft className="h-4 w-4" />
              {locale === "ar" ? "الرئيسية" : "Home"}
            </Link>
            <LanguageSwitcher />
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">{t("auth.loginTitle")}</h1>
            <p className="mt-2 text-slate-500">{t("auth.loginSubtitle")}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-100 p-4 text-sm text-red-700">{error}</div>
            )}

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
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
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
              <LogIn className="h-4 w-4" />
              {t("auth.signIn")}
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            {t("auth.noAccount")}{" "}
            <Link href="/auth/register" className="font-medium text-blue-600 hover:text-blue-700 transition">
              {t("auth.createAccount")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
