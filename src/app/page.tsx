"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/provider";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { Button } from "@/components/ui/button";
import {
  FileText,
  MessageSquare,
  BarChart3,
  TrendingUp,
  Shield,
  Users,
  ArrowRight,
  Sparkles,
  CheckCircle,
  Briefcase,
  GraduationCap,
  Building2,
  ChevronRight,
  Zap,
  Target,
  BookOpen,
} from "lucide-react";

export default function LandingPage() {
  const { t, locale } = useI18n();

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 glass">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold gradient-text">
            {t("common.forsa")}
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition">{t("landing.features")}</a>
            <a href="#how-it-works" className="hover:text-blue-600 transition">{t("landing.howItWorks")}</a>
            <Link href="/pricing" className="hover:text-blue-600 transition">{locale === "ar" ? "الأسعار" : "Pricing"}</Link>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher className="text-slate-600" />
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">{t("common.login")}</Button>
            </Link>
            <Link href="/auth/register">
              <Button size="sm">{t("common.register")}</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-teal-50" />
        <div className="absolute top-20 -right-20 w-96 h-96 bg-blue-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-10 -left-20 w-72 h-72 bg-teal-100/40 rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-1.5 text-sm font-medium text-blue-700 mb-6 border border-blue-100">
              <Sparkles className="h-4 w-4" />
              {t("landing.trustedBy")}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 leading-tight">
              {t("landing.heroTitle")}
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
              {t("landing.heroSubtitle")}
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/auth/register">
                <Button size="lg" className="text-base px-8 py-3 shadow-lg shadow-blue-600/20">
                  {t("landing.getStarted")}
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/auth/register?role=employer">
                <Button variant="outline" size="lg" className="text-base px-8 py-3">
                  {t("landing.forEmployers")}
                  <Building2 className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats strip */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { icon: Sparkles, label: locale === "ar" ? "مدعوم بالذكاء الاصطناعي" : "AI-Powered", value: locale === "ar" ? "مقابلات" : "Interviews" },
              { icon: Shield, label: locale === "ar" ? "خصوصية أولًا" : "Privacy First", value: locale === "ar" ? "بيانات محمية" : "Data Protected" },
              { icon: Target, label: locale === "ar" ? "تقييم عادل" : "Fair Evaluation", value: locale === "ar" ? "معايير شفافة" : "Transparent" },
              { icon: GraduationCap, label: locale === "ar" ? "مسار تطوير" : "Growth Path", value: locale === "ar" ? "لكل متقدم" : "For Everyone" },
            ].map((stat) => (
              <div key={stat.label} className="text-center p-4 rounded-xl bg-white/60 backdrop-blur border border-slate-100">
                <stat.icon className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-900">{stat.value}</p>
                <p className="text-xs text-slate-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-2">
              {t("landing.howItWorks")}
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              {locale === "ar" ? "أربع خطوات بسيطة" : "Four simple steps"}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: 1, icon: FileText, title: t("landing.step1Title"), desc: t("landing.step1Desc") },
              { step: 2, icon: MessageSquare, title: t("landing.step2Title"), desc: t("landing.step2Desc") },
              { step: 3, icon: BarChart3, title: t("landing.step3Title"), desc: t("landing.step3Desc") },
              { step: 4, icon: TrendingUp, title: t("landing.step4Title"), desc: t("landing.step4Desc") },
            ].map((item) => (
              <div key={item.step} className="relative group">
                <div className="relative bg-white rounded-2xl p-6 border border-slate-100 card-hover h-full">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-50 text-blue-600 mb-4">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <span className="absolute top-4 ltr:right-4 rtl:left-4 text-5xl font-bold text-slate-100 select-none">
                    {item.step}
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
                {item.step < 4 && (
                  <div className="hidden md:block absolute top-1/2 ltr:-right-4 rtl:-left-4 z-10">
                    <ChevronRight className="h-5 w-5 text-slate-300 rtl:rotate-180" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 sm:py-28 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-2">
              {t("landing.features")}
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              {locale === "ar" ? "كل ما تحتاجه في مكان واحد" : "Everything you need, in one place"}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: FileText, title: t("landing.featureCv"), desc: t("landing.featureCvDesc"), gradient: "from-blue-500 to-blue-600" },
              { icon: MessageSquare, title: t("landing.featureInterview"), desc: t("landing.featureInterviewDesc"), gradient: "from-teal-500 to-teal-600" },
              { icon: BarChart3, title: t("landing.featureReport"), desc: t("landing.featureReportDesc"), gradient: "from-indigo-500 to-indigo-600" },
              { icon: Users, title: t("landing.featureRanking"), desc: t("landing.featureRankingDesc"), gradient: "from-green-500 to-green-600" },
              { icon: BookOpen, title: t("landing.featureDev"), desc: t("landing.featureDevDesc"), gradient: "from-amber-500 to-orange-500" },
              { icon: Building2, title: t("landing.featureEmployer"), desc: t("landing.featureEmployerDesc"), gradient: "from-purple-500 to-purple-600" },
            ].map((feature) => (
              <div key={feature.title} className="bg-white rounded-2xl p-6 border border-slate-100 card-hover group">
                <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br ${feature.gradient} text-white mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two audiences */}
      <section className="py-20 sm:py-28 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-3xl p-8 sm:p-10 border border-blue-100">
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700 mb-4">
                <GraduationCap className="h-4 w-4" />
                {t("landing.forCandidates")}
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">
                {locale === "ar" ? "اعرف مستواك الحقيقي" : "Know where you truly stand"}
              </h3>
              <ul className="space-y-3 mb-6">
                {(locale === "ar"
                  ? ["حسّن سيرتك الذاتية بالذكاء الاصطناعي", "تدرّب بمقابلة تفاعلية", "احصل على تقرير مفصّل بنقاط القوة", "احصل على خطة تطوير شخصية"]
                  : ["Get your CV analyzed and improved by AI", "Practice with an adaptive AI interview", "Receive a detailed strengths report", "Get a personalized development plan"]
                ).map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/auth/register">
                <Button>{t("landing.getStarted")} <ArrowRight className="h-4 w-4" /></Button>
              </Link>
            </div>
            <div className="bg-gradient-to-br from-teal-50 to-teal-100/50 rounded-3xl p-8 sm:p-10 border border-teal-100">
              <div className="inline-flex items-center gap-2 rounded-full bg-teal-100 px-3 py-1 text-sm font-medium text-teal-700 mb-4">
                <Building2 className="h-4 w-4" />
                {t("landing.forEmployers")}
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">
                {locale === "ar" ? "قابل الأنسب فقط" : "Interview only the best fit"}
              </h3>
              <ul className="space-y-3 mb-6">
                {(locale === "ar"
                  ? ["فرز المتقدمين بالذكاء الاصطناعي", "تقارير تقييم منظمة", "ترتيب المرشحين حسب الجاهزية", "القرار النهائي بيدك دائمًا"]
                  : ["AI-powered candidate screening", "Structured evaluation reports", "Candidates ranked by readiness", "Final hiring decision stays with you"]
                ).map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/auth/register?role=employer">
                <Button className="bg-teal-600 hover:bg-teal-700">{t("landing.forEmployers")} <ArrowRight className="h-4 w-4" /></Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="py-20 sm:py-28 bg-slate-900 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold">
              {locale === "ar" ? "الثقة والخصوصية" : "Trust & Privacy"}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { icon: Shield, title: locale === "ar" ? "بيانات محمية" : "Data Protected", desc: t("landing.privacyFirst") },
              { icon: Users, title: locale === "ar" ? "القرار بيد الإنسان" : "Human Decision", desc: t("landing.humanDecision") },
              { icon: Zap, title: locale === "ar" ? "تقييم عادل" : "Fair Assessment", desc: locale === "ar" ? "لا نقيّم بناءً على اللهجة أو الجنس أو الخلفية." : "We never evaluate based on accent, gender, or background." },
            ].map((item) => (
              <div key={item.title} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 mb-4">
                  <item.icon className="h-6 w-6 text-blue-300" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28 bg-gradient-to-r from-blue-600 to-teal-600 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">{t("landing.ctaTitle")}</h2>
          <p className="text-lg text-blue-100 mb-8">{t("landing.ctaSubtitle")}</p>
          <Link href="/auth/register">
            <Button size="lg" className="bg-white text-blue-700 hover:bg-blue-50 text-base px-8 shadow-lg">
              {t("landing.ctaButton")} <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-400 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <span className="text-xl font-bold text-white gradient-text">{t("common.forsa")}</span>
              <p className="text-sm mt-1 max-w-xs">{t("landing.heroSubtitle").slice(0, 80)}...</p>
            </div>
            <div className="flex items-center gap-6 text-sm">
              <a href="#features" className="hover:text-white transition">{t("landing.features")}</a>
              <a href="#how-it-works" className="hover:text-white transition">{t("landing.howItWorks")}</a>
              <Link href="/pricing" className="hover:text-white transition">{locale === "ar" ? "الأسعار" : "Pricing"}</Link>
              <Link href="/auth/login" className="hover:text-white transition">{t("common.login")}</Link>
              <Link href="/auth/register" className="hover:text-white transition">{t("common.register")}</Link>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs">&copy; 2026 {t("common.forsa")}. {t("landing.footer")}.</p>
            <p className="text-xs">{locale === "ar" ? "رؤية عمان 2040 — العمل اللائق ونمو الاقتصاد" : "Oman Vision 2040 — Decent Work & Economic Growth"}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
