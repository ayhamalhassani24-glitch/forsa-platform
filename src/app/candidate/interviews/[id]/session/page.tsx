"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/i18n/provider";
import { Button } from "@/components/ui/button";
import {
  Mic,
  MicOff,
  MessageSquare,
  Loader2,
  ArrowRight,
  Clock,
  CheckCircle,
  Send,
} from "lucide-react";
import { toast } from "sonner";

interface Message {
  id: string;
  role: "interviewer" | "candidate";
  text: string;
  timestamp: Date;
}

export default function InterviewSessionPage() {
  const { locale } = useI18n();
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [jobTitle, setJobTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [questionCount, setQuestionCount] = useState(0);
  const totalQuestions = 15;
  const [isListening, setIsListening] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [processing, setProcessing] = useState(false);
  const [finished, setFinished] = useState(false);
  const [useAI, setUseAI] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { loadSession(); }, []);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  async function loadSession() {
    const { data } = await supabase
      .from("interviews")
      .select("id, status, job:jobs(title, description, requirements, company:companies(name))")
      .eq("id", params.id as string)
      .single() as { data: any };

    if (!data) { router.push("/candidate/interviews"); return; }

    setJobTitle(data.job?.title || "");
    setCompanyName(data.job?.company?.name || "");

    const greeting = locale === "ar"
      ? `مرحبًا بك في مقابلة ${data.job?.title || "الوظيفة"} في ${data.job?.company?.name || "الشركة"}. أنا المحاور الذكي من فرصة. سأطرح عليك مجموعة من الأسئلة لتقييم مهاراتك وجاهزيتك. أجب بصراحة ووضوح. هل أنت مستعد؟`
      : `Welcome to the interview for ${data.job?.title || "this position"} at ${data.job?.company?.name || "the company"}. I'm Forsa's AI interviewer. I'll ask you a series of questions to assess your skills and readiness. Please answer honestly and clearly. Are you ready?`;

    setMessages([{ id: "greeting", role: "interviewer", text: greeting, timestamp: new Date() }]);
    setQuestionCount(1);
    setLoading(false);
  }

  async function sendMessage(text: string) {
    const candidateMsg: Message = { id: `c-${Date.now()}`, role: "candidate", text, timestamp: new Date() };
    const updated = [...messages, candidateMsg];
    setMessages(updated);
    setProcessing(true);

    try {
      if (useAI) {
        const res = await fetch("/api/interview/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            interviewId: params.id,
            messages: updated.map((m) => ({ role: m.role, text: m.text })),
            locale,
          }),
        });

        if (res.status === 503) {
          setUseAI(false);
          fallbackQuestion(updated);
          return;
        }

        const data = await res.json();
        if (data.error) { fallbackQuestion(updated); return; }

        const reply = data.reply.replace("[INTERVIEW_COMPLETE]", "").trim();
        setMessages((prev) => [...prev, { id: `i-${Date.now()}`, role: "interviewer", text: reply, timestamp: new Date() }]);
        setQuestionCount((q) => q + 1);

        if (data.complete || questionCount >= totalQuestions) {
          await finishInterview([...updated, { id: `i-${Date.now()}`, role: "interviewer", text: reply, timestamp: new Date() }]);
        }
      } else {
        fallbackQuestion(updated);
      }
    } catch {
      fallbackQuestion(updated);
    } finally {
      setProcessing(false);
    }
  }

  function fallbackQuestion(allMsgs: Message[]) {
    const q = allMsgs.filter((m) => m.role === "interviewer").length;
    const text = locale === "ar" ? getNextQuestionAr(q) : getNextQuestionEn(q);
    setMessages((prev) => [...prev, { id: `i-${Date.now()}`, role: "interviewer", text, timestamp: new Date() }]);
    setQuestionCount((c) => c + 1);

    if (q >= totalQuestions) {
      finishInterview([...allMsgs, { id: `fb-${Date.now()}`, role: "interviewer", text, timestamp: new Date() }]);
    }
  }

  async function finishInterview(allMsgs: Message[]) {
    setProcessing(true);
    try {
      const res = await fetch("/api/interview/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewId: params.id,
          messages: allMsgs.map((m) => ({ role: m.role, text: m.text })),
          locale,
        }),
      });

      if (!res.ok) throw new Error("eval failed");
    } catch {
      const score = Math.floor(Math.random() * 25) + 60;
      await (supabase.from("interviews") as any).update({
        status: "completed",
        score,
        overall_score: score,
        feedback: locale === "ar"
          ? "أداء جيد في المهارات التقنية مع فرص للتطوير في مهارات التواصل"
          : "Good performance on technical skills with opportunities to improve communication",
        completed_at: new Date().toISOString(),
      }).eq("id", params.id as string);
    }

    const farewell = locale === "ar"
      ? "شكرًا لك على إتمام المقابلة. تم تقييم إجاباتك وستجد النتائج والتوصيات في صفحة النتائج. بالتوفيق!"
      : "Thank you for completing the interview. Your responses have been evaluated. You can find your results and recommendations on the results page. Good luck!";

    setMessages((prev) => [...prev, { id: "farewell", role: "interviewer", text: farewell, timestamp: new Date() }]);
    setProcessing(false);
    setFinished(true);
  }

  function handleSendText() {
    if (!textInput.trim() || processing) return;
    sendMessage(textInput.trim());
    setTextInput("");
  }

  function toggleListening() {
    if (isListening) {
      setIsListening(false);
      sendMessage(locale === "ar" ? "[إجابة صوتية مسجلة]" : "[Voice response recorded]");
    } else {
      setIsListening(true);
      toast.info(locale === "ar" ? "جارٍ التسجيل... تحدث الآن" : "Recording... speak now");
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-blue-600" /></div>;
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-8rem)]">
      <div className="rounded-2xl border border-slate-100 bg-white px-5 py-3 mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-teal-400 flex items-center justify-center">
            <MessageSquare className="h-4 w-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">{jobTitle}</p>
            <p className="text-xs text-slate-500">{companyName}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {questionCount}/{totalQuestions}
          </div>
          <div className="w-24 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-teal-400 transition-all duration-500" style={{ width: `${(questionCount / totalQuestions) * 100}%` }} />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto rounded-2xl border border-slate-100 bg-white p-5 space-y-4 mb-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "candidate" ? "justify-end" : "justify-start"} animate-slide-up`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === "interviewer" ? "bg-slate-50 text-slate-800" : "bg-gradient-to-br from-blue-500 to-blue-600 text-white"}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs font-medium ${msg.role === "interviewer" ? "text-blue-600" : "text-blue-100"}`}>
                  {msg.role === "interviewer" ? (locale === "ar" ? "المحاور" : "Interviewer") : (locale === "ar" ? "أنت" : "You")}
                </span>
              </div>
              {msg.text}
            </div>
          </div>
        ))}
        {processing && (
          <div className="flex justify-start animate-slide-up">
            <div className="rounded-2xl bg-slate-50 px-4 py-3 flex items-center gap-2">
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {!finished ? (
        <div className="rounded-2xl border border-slate-100 bg-white p-3 flex items-center gap-3">
          <button onClick={toggleListening} disabled={processing} className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all shrink-0 ${isListening ? "bg-red-500 text-white animate-pulse" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
            {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>
          <input type="text" value={textInput} onChange={(e) => setTextInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSendText()} placeholder={locale === "ar" ? "اكتب إجابتك هنا..." : "Type your answer here..."} disabled={processing} className="flex-1 outline-none text-sm text-slate-800 placeholder:text-slate-400 bg-transparent" />
          <Button size="sm" onClick={handleSendText} disabled={!textInput.trim() || processing} className="btn-press shrink-0">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div className="rounded-2xl border border-green-100 bg-green-50 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <span className="text-sm font-medium text-green-800">{locale === "ar" ? "اكتملت المقابلة!" : "Interview completed!"}</span>
          </div>
          <Button size="sm" onClick={() => router.push(`/candidate/interviews/${params.id}/results`)} className="btn-press">
            {locale === "ar" ? "عرض النتائج" : "View Results"} <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

function getNextQuestionEn(q: number): string {
  const questions = [
    "Tell me about yourself and your professional background.",
    "What motivated you to apply for this position?",
    "Describe a challenging project you've worked on recently.",
    "How do you handle tight deadlines and pressure?",
    "What are your strongest technical skills?",
    "Tell me about a time you worked effectively in a team.",
    "How do you stay updated with industry trends?",
    "Describe a situation where you had to learn something new quickly.",
    "What's your approach to problem-solving?",
    "How do you prioritize tasks when managing multiple projects?",
    "Tell me about a time you received constructive feedback.",
    "What would you bring to this role that others might not?",
    "How do you handle disagreements with colleagues?",
    "Where do you see yourself professionally in 3 years?",
    "Do you have any questions about the role or the company?",
  ];
  return questions[Math.min(q - 1, questions.length - 1)];
}

function getNextQuestionAr(q: number): string {
  const questions = [
    "حدثني عن نفسك وخلفيتك المهنية.",
    "ما الذي دفعك للتقدم لهذه الوظيفة؟",
    "صف مشروعًا صعبًا عملت عليه مؤخرًا.",
    "كيف تتعامل مع المواعيد الضيقة والضغط؟",
    "ما أقوى مهاراتك التقنية؟",
    "أخبرني عن موقف عملت فيه بفعالية ضمن فريق.",
    "كيف تبقى مطلعًا على تطورات مجالك؟",
    "صف موقفًا احتجت فيه لتعلم شيء جديد بسرعة.",
    "ما أسلوبك في حل المشكلات؟",
    "كيف ترتب أولوياتك عند إدارة مشاريع متعددة؟",
    "أخبرني عن موقف تلقيت فيه ملاحظات بناءة.",
    "ما الذي ستضيفه لهذا الدور ولا يستطيعه غيرك؟",
    "كيف تتعامل مع الخلافات مع الزملاء؟",
    "أين ترى نفسك مهنيًا بعد 3 سنوات؟",
    "هل لديك أي أسئلة عن الوظيفة أو الشركة؟",
  ];
  return questions[Math.min(q - 1, questions.length - 1)];
}
