import Link from "next/link";
import {
  ArrowRight,
  Brain,
  BarChart3,
  Users,
  Shield,
  Sparkles,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto max-w-7xl flex items-center justify-between px-4 sm:px-6 h-16">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            Forsa
          </Link>
          <div className="hidden sm:flex items-center gap-6 text-sm text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 transition">
              How it Works
            </a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button size="sm">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/50 to-teal-50/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20 sm:py-32 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-700 mb-6">
            <Sparkles className="h-4 w-4" />
            AI-Powered Recruitment
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 max-w-4xl mx-auto leading-tight">
            Better Preparation.{" "}
            <span className="text-blue-600">Clearer Evaluation.</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto">
            Forsa conducts intelligent preliminary interviews, ranks candidates
            by real readiness, and gives everyone a development path — not just a
            rejection.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/register">
              <Button size="lg" className="text-base px-8">
                Start Free
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/auth/register?role=employer">
              <Button variant="outline" size="lg" className="text-base px-8">
                For Employers
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              One Platform, Complete Journey
            </h2>
            <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
              From CV analysis to AI interviews to development plans — connected,
              not scattered.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                title: "AI Interviews",
                desc: "15-20 adaptive questions based on the job and your answers. Voice-based, natural conversation.",
              },
              {
                icon: BarChart3,
                title: "Smart Ranking",
                desc: "Candidates ranked by actual readiness, not just resume keywords. Companies meet the best fits first.",
              },
              {
                icon: Target,
                title: "Development Plans",
                desc: "Not selected? Get a clear plan showing what to improve and how, with real workshops and resources.",
              },
              {
                icon: Sparkles,
                title: "CV Enhancement",
                desc: "AI improves your CV structure and language without inventing qualifications you don't have.",
              },
              {
                icon: Users,
                title: "For Both Sides",
                desc: "Employers save screening time. Candidates get honest feedback. No one leaves empty-handed.",
              },
              {
                icon: Shield,
                title: "Human Decision",
                desc: "AI recommends, humans decide. The final hiring choice always belongs to the employer.",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-slate-200 p-6 transition-all hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100/50"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
              How Forsa Works
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: "01",
                title: "Upload CV",
                desc: "Upload your CV and let AI analyze and enhance it.",
              },
              {
                step: "02",
                title: "AI Interview",
                desc: "Take an adaptive voice interview tailored to the role.",
              },
              {
                step: "03",
                title: "Get Ranked",
                desc: "AI evaluates and ranks all candidates by readiness.",
              },
              {
                step: "04",
                title: "Grow or Get Hired",
                desc: "Top candidates meet employers. Others get a growth plan.",
              },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white text-lg font-bold">
                  {item.step}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
            Ready to Transform Your Hiring?
          </h2>
          <p className="mt-4 text-lg text-slate-600">
            Join Forsa and experience AI-powered recruitment built for Oman.
          </p>
          <div className="mt-8">
            <Link href="/auth/register">
              <Button size="lg" className="text-base px-10">
                Get Started Free
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            &copy; 2026 Forsa. Built in Oman.
          </p>
          <div className="flex gap-6 text-sm text-slate-500">
            <a href="#" className="hover:text-slate-700">
              Privacy
            </a>
            <a href="#" className="hover:text-slate-700">
              Terms
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
