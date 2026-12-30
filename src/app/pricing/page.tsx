"use client";

import { useI18n } from "@/i18n/provider";
import { PageTransition, StaggerContainer } from "@/components/ui/page-transition";
import { Button } from "@/components/ui/button";
import { CheckCircle, Sparkles, Building2, User, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function PricingPage() {
  const { locale } = useI18n();

  const individualPlans = [
    {
      name: locale === "ar" ? "مقابلة واحدة" : "Single Interview",
      price: "3",
      unit: locale === "ar" ? "ر.ع / مقابلة" : "OMR / interview",
      features: locale === "ar"
        ? ["مقابلة تفاعلية واحدة", "تقرير نتائج مفصل", "خطة تطوير شخصية", "توصيات بمصادر تعلم"]
        : ["One interactive interview", "Detailed results report", "Personal development plan", "Learning resource recommendations"],
    },
    {
      name: locale === "ar" ? "باقة 5 مقابلات" : "5-Interview Pack",
      price: "12",
      unit: locale === "ar" ? "ر.ع / 2.40 للمقابلة" : "OMR / 2.40 per interview",
      popular: true,
      features: locale === "ar"
        ? ["5 مقابلات تفاعلية", "تقارير نتائج مفصلة", "خطة تطوير شخصية", "متابعة التقدم", "أولوية في الدعم"]
        : ["5 interactive interviews", "Detailed results reports", "Personal development plan", "Progress tracking", "Priority support"],
    },
    {
      name: locale === "ar" ? "باقة 10 مقابلات" : "10-Interview Pack",
      price: "22",
      unit: locale === "ar" ? "ر.ع / 2.20 للمقابلة" : "OMR / 2.20 per interview",
      features: locale === "ar"
        ? ["10 مقابلات تفاعلية", "تقارير نتائج مفصلة", "خطة تطوير شاملة", "متابعة التقدم", "أولوية في الدعم", "تحسين السيرة الذاتية"]
        : ["10 interactive interviews", "Detailed results reports", "Comprehensive development plan", "Progress tracking", "Priority support", "CV enhancement"],
    },
  ];

  const companyPlan = {
    name: locale === "ar" ? "باقة الشركات" : "Company Plan",
    price: "150",
    unit: locale === "ar" ? "ر.ع / شهريًا" : "OMR / month",
    contract: locale === "ar" ? "عقد 6 أشهر" : "6-month contract",
    features: locale === "ar"
      ? ["60 مقابلة شهريًا", "3 مقاعد للمستخدمين", "لوحة تحكم للشركة", "تقارير تقييم منظمة", "ترتيب وفلترة المرشحين", "تقارير بالعربية والإنجليزية", "دعم فني مخصص"]
      : ["60 interviews/month", "3 user seats", "Company dashboard", "Structured evaluation reports", "Candidate ranking & filtering", "Arabic & English reports", "Dedicated support"],
  };

  return (
    <PageTransition className="max-w-6xl mx-auto px-4 py-12 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
          {locale === "ar" ? "الأسعار والباقات" : "Pricing"}
        </h1>
        <p className="text-slate-500 max-w-xl mx-auto">
          {locale === "ar"
            ? "ابدأ بمقابلة واحدة أو اختر الباقة المناسبة لاحتياجاتك"
            : "Start with a single interview or choose the plan that fits your needs"}
        </p>
      </div>

      {/* Individual plans */}
      <div>
        <div className="flex items-center gap-2 mb-6">
          <User className="h-5 w-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-slate-900">{locale === "ar" ? "للأفراد" : "For Individuals"}</h2>
        </div>
        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {individualPlans.map((plan) => (
            <div key={plan.name} className={`rounded-2xl border p-6 flex flex-col ${plan.popular ? "border-blue-200 bg-blue-50/30 ring-1 ring-blue-200" : "border-slate-100 bg-white"}`}>
              {plan.popular && (
                <div className="flex items-center gap-1.5 mb-3">
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                  <span className="text-xs font-semibold text-blue-600">{locale === "ar" ? "الأكثر شيوعًا" : "Most Popular"}</span>
                </div>
              )}
              <h3 className="text-base font-semibold text-slate-900">{plan.name}</h3>
              <div className="mt-3 mb-5">
                <span className="text-3xl font-bold text-slate-900">{plan.price}</span>
                <span className="text-sm text-slate-500 ml-1">{plan.unit}</span>
              </div>
              <ul className="space-y-2.5 flex-1">
                {plan.features.map((f, i) => (
                  <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 shrink-0 mt-0.5" /> {f}
                  </li>
                ))}
              </ul>
              <Link href="/auth/register" className="mt-6">
                <Button className="w-full btn-press" variant={plan.popular ? "primary" : "outline"}>
                  {locale === "ar" ? "ابدأ الآن" : "Get Started"} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          ))}
        </StaggerContainer>
      </div>

      {/* Company plan */}
      <div>
        <div className="flex items-center gap-2 mb-6">
          <Building2 className="h-5 w-5 text-teal-600" />
          <h2 className="text-lg font-semibold text-slate-900">{locale === "ar" ? "للشركات" : "For Companies"}</h2>
        </div>
        <div className="rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50/50 to-blue-50/30 p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900">{companyPlan.name}</h3>
              <div className="mt-3">
                <span className="text-4xl font-bold text-slate-900">{companyPlan.price}</span>
                <span className="text-sm text-slate-500 ml-1">{companyPlan.unit}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{companyPlan.contract}</p>
              <Link href="/auth/register" className="mt-6 inline-block">
                <Button className="btn-press" size="lg">
                  {locale === "ar" ? "تواصل معنا" : "Contact Us"} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <ul className="space-y-2.5">
              {companyPlan.features.map((f, i) => (
                <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-teal-500 shrink-0 mt-0.5" /> {f}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
