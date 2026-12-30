"use client";

import { useI18n, type Locale } from "@/i18n/provider";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useI18n();

  const toggle = () => {
    const next: Locale = locale === "en" ? "ar" : "en";
    setLocale(next);
  };

  return (
    <button
      onClick={toggle}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors hover:bg-slate-100",
        className
      )}
      title={locale === "en" ? "التبديل إلى العربية" : "Switch to English"}
    >
      <Globe className="h-4 w-4" />
      {locale === "en" ? "العربية" : "English"}
    </button>
  );
}
