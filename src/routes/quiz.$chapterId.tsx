import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CURRICULUM } from "@/data/curriculum";
import { generateChapterQuiz, type QuizQuestion } from "@/lib/quiz.functions";
import { useProgress } from "@/lib/progress";
import { recordQuizBonusIfEligible } from "@/lib/telemetry";
import { useQuizBadges } from "@/lib/quizBadges";
import { AppShell } from "@/components/zrobo/AppShell";
import { Confetti } from "@/components/zrobo/Confetti";
import {
  ArrowLeft,
  Check,
  X,
  RotateCcw,
  Trophy,
  Sparkles,
  Lock,
  Brain,
  HelpCircle,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

export const Route = createFileRoute("/quiz/$chapterId")({
  head: ({ params }) => {
    const ch = CURRICULUM.find((c) => c.id === Number(params.chapterId));
    return {
      meta: [
        { title: ch ? `Chapter Assessment: ${ch.title} — ZRobo` : "Chapter Assessment — ZRobo" },
        {
          name: "description",
          content: ch ? `Test your knowledge of ${ch.title}` : "ZRobo chapter quiz",
        },
      ],
    };
  },
  component: QuizPage,
});

function AnimatedScoreValue({ target }: { target: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (target <= 0) {
      setCount(0);
      return;
    }
    const duration = 800;
    const steps = Math.min(target, 20);
    const stepTime = duration / steps;
    let current = 0;
    const timer = setInterval(() => {
      current++;
      const progress = current / steps;
      setCount(Math.round(target * progress));
      if (current >= steps) {
        clearInterval(timer);
        setCount(target);
      }
    }, stepTime);
    return () => clearInterval(timer);
  }, [target]);

  return <span>{count}</span>;
}

function QuizPage() {
  const { chapterId } = Route.useParams();
  const id = Number(chapterId);
  const chapter = CURRICULUM.find((c) => c.id === id);
  const navigate = useNavigate();
  const { isChapterComplete } = useProgress();
  const { getBadge, saveBadge } = useQuizBadges();
  const askQuiz = useServerFn(generateChapterQuiz);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [triggerConfetti, setTriggerConfetti] = useState(false);
  const [unlockedOverride, setUnlockedOverride] = useState(false);

  const locked = !chapter || (!isChapterComplete(id) && !unlockedOverride);
  const existingBadge = chapter ? getBadge(id) : undefined;

  async function loadQuiz() {
    if (!chapter) return;
    setLoading(true);
    setError(null);
    setSubmitted(false);
    setTriggerConfetti(false);
    setAnswers({});
    try {
      const res = await askQuiz({ data: { chapterId: id } });
      if (res?.error || !res?.questions?.length) {
        setError(res?.error ?? "Could not generate quiz questions.");
        setQuestions([]);
      } else {
        setQuestions(res.questions);
      }
    } catch (err) {
      console.error("Quiz load failed", err);
      setError("Communication issue loading assessment questions. Click retry.");
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!locked && questions.length === 0 && !loading) {
      void loadQuiz();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, locked]);

  if (!chapter) {
    return (
      <main className="grid min-h-screen place-items-center p-6 text-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Chapter not found</h1>
          <Link to="/path" className="mt-3 inline-block text-blue-400 underline">
            Return to Curriculum Path
          </Link>
        </div>
      </main>
    );
  }

  const correctCount = submitted
    ? questions.reduce((n, q, i) => n + (answers[i] === q.correctIndex ? 1 : 0), 0)
    : 0;
  const passed = submitted && correctCount >= Math.ceil(questions.length * 0.7);

  function submit() {
    if (Object.keys(answers).length < questions.length) return;
    const score = questions.reduce((n, q, i) => n + (answers[i] === q.correctIndex ? 1 : 0), 0);
    setSubmitted(true);
    const isPass = score >= Math.ceil(questions.length * 0.7);
    if (isPass) {
      saveBadge({
        chapterId: id,
        score,
        total: questions.length,
        earnedAt: new Date().toISOString(),
      });
      setTriggerConfetti(true);
    }
    recordQuizBonusIfEligible(id, score, questions.length);
  }

  return (
    <AppShell customTitle={`Assessment // Chapter 0${chapter.id}`} customCategory="Certification">
      <Confetti trigger={triggerConfetti} />

      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => navigate({ to: "/path" })}
              className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white hover:border-blue-500/30 transition"
              title="Return to Path"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
              <Link to="/path" className="hover:text-blue-400 transition-colors">
                Curriculum
              </Link>
              <span>/</span>
              <span className="text-slate-300">Chapter 0{chapter.id}</span>
              <span>/</span>
              <span className="text-amber-400 font-semibold">Mastery Assessment</span>
            </div>
          </div>

          {existingBadge && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-400/40 bg-amber-500/10 text-xs font-mono font-bold text-amber-300">
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              Verified Score: {existingBadge.score}/{existingBadge.total}
            </span>
          )}
        </div>

        {/* Assessment Overview Header */}
        <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-6 sm:p-8 backdrop-blur-xl shadow-xl">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-600/50 via-amber-400 to-transparent" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400">
                ASSESSMENT GATE // CHAPTER 0{chapter.id}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {chapter.title} Comprehensive Quiz
              </h1>
              <p className="text-sm text-slate-400 max-w-xl">{chapter.tagline}</p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-black/40 px-4 py-3 shrink-0">
              <ShieldCheck className="h-5 w-5 text-amber-400" />
              <div className="text-left">
                <p className="text-[10px] font-mono uppercase text-slate-500">Benchmark</p>
                <p className="text-xs font-bold text-slate-300">70% Minimum for Credential</p>
              </div>
            </div>
          </div>
        </section>

        {locked ? (
          <section className="rounded-2xl border border-dashed border-white/[0.1] bg-black/20 p-8 sm:p-10 text-center space-y-4">
            <div className="grid h-12 w-12 mx-auto place-items-center rounded-2xl border border-slate-800 bg-[#0E131C] text-slate-500">
              <Lock className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">Assessment Gate Locked</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Chapter 0{chapter.id} curriculum modules are recommended before challenging this credential. You can complete all lessons or challenge the gate immediately in Practice Mode.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setUnlockedOverride(true);
                  if (questions.length === 0 && !loading) {
                    void loadQuiz();
                  }
                }}
                className="w-full sm:w-auto rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-500/20 transition flex items-center justify-center gap-2"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Challenge Gate Now (Practice Mode)</span>
              </button>
              <Link
                to="/path"
                className="w-full sm:w-auto rounded-xl border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] px-5 py-2.5 text-xs font-bold text-slate-300 hover:text-white transition"
              >
                Open Chapter Modules
              </Link>
            </div>
          </section>
        ) : loading ? (
          <section className="grid place-items-center rounded-2xl border border-white/[0.08] bg-[#0D1118]/80 p-12 text-center space-y-3">
            <Sparkles className="h-8 w-8 animate-pulse text-blue-400" />
            <p className="text-sm font-semibold text-white">Generating Neural Assessment Questions…</p>
            <p className="text-xs text-slate-500 font-mono">Synthesizing curriculum concepts for Chapter {chapter.id}</p>
          </section>
        ) : error ? (
          <section className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-6 text-center space-y-3">
            <p className="text-sm text-rose-300">{error}</p>
            <button
              onClick={loadQuiz}
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-500/20 transition"
            >
              Retry Generation
            </button>
          </section>
        ) : (
          <div className="space-y-6">
            {/* Questions List */}
            <div className="space-y-4">
              {questions.map((q, i) => {
                const picked = answers[i];
                return (
                  <div
                    key={i}
                    className="rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-5 sm:p-6 backdrop-blur-xl shadow-lg space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-400">
                        QUESTION {i + 1} OF {questions.length}
                      </span>
                      {submitted && answers[i] === q.correctIndex && (
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-emerald-400 uppercase">
                          <Check className="h-3 w-3" /> Correct (+10 XP)
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm sm:text-base font-semibold text-white leading-relaxed">
                      {q.question}
                    </h3>

                    {/* Choices */}
                    <div className="grid gap-2.5">
                      {q.choices.map((c, ci) => {
                        const isPicked = picked === ci;
                        const isCorrect = ci === q.correctIndex;

                        let borderClass = "border-white/[0.06] hover:border-white/[0.15] bg-black/30";
                        let textClass = "text-slate-300";

                        if (submitted) {
                          if (isCorrect) {
                            borderClass = "border-emerald-500/60 bg-emerald-500/10";
                            textClass = "text-emerald-300 font-semibold";
                          } else if (isPicked) {
                            borderClass = "border-rose-500/60 bg-rose-500/10";
                            textClass = "text-rose-300";
                          }
                        } else if (isPicked) {
                          borderClass = "border-blue-400 bg-blue-500/15";
                          textClass = "text-white font-semibold";
                        }

                        return (
                          <button
                            key={ci}
                            disabled={submitted}
                            onClick={() => setAnswers((a) => ({ ...a, [i]: ci }))}
                            className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left text-xs sm:text-sm transition-all ${borderClass}`}
                          >
                            <span className={textClass}>{c}</span>
                            {submitted && isCorrect && (
                              <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                            )}
                            {submitted && isPicked && !isCorrect && (
                              <X className="h-4 w-4 shrink-0 text-rose-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <div className="rounded-xl border border-white/[0.06] bg-black/40 p-3.5 text-xs text-slate-400">
                        <strong className="text-white font-mono uppercase text-[10px] tracking-wider block mb-1">
                          Engineering Principle:
                        </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Submission / Results Section */}
            <div className="pt-2">
              {!submitted ? (
                <button
                  onClick={submit}
                  disabled={Object.keys(answers).length < questions.length}
                  className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition-all disabled:opacity-40 disabled:hover:bg-blue-600"
                >
                  Submit Assessment ({Object.keys(answers).length}/{questions.length} Answered)
                </button>
              ) : (
                <div className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-6 sm:p-8 backdrop-blur-xl shadow-xl text-center">
                  <div
                    className={`grid h-16 w-16 mx-auto place-items-center rounded-2xl border ${
                      passed
                        ? "border-amber-400/50 bg-amber-500/10 text-amber-300"
                        : "border-slate-700 bg-black/30 text-slate-400"
                    }`}
                  >
                    <Trophy className="h-8 w-8" />
                  </div>

                  <div>
                    <span
                      className={`font-mono text-[10px] font-bold uppercase tracking-widest ${
                        passed ? "text-amber-400" : "text-slate-400"
                      }`}
                    >
                      {passed ? "Assessment Passed · Credential Unlocked" : "Threshold Not Met"}
                    </span>
                    <h2 className="text-2xl font-bold text-white mt-1">
                      <AnimatedScoreValue target={correctCount} /> of {questions.length} Correct
                    </h2>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                      {passed
                        ? `Congratulations! Chapter ${chapter.id} mastery credential recorded to your User Panel.`
                        : "A score of 70% or greater is required to earn the chapter mastery badge. Review curriculum and retake."}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center max-w-md mx-auto">
                    <button
                      onClick={loadQuiz}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] py-2.5 px-4 text-xs font-bold text-white hover:bg-white/[0.06] transition"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Retake Assessment
                    </button>
                    <Link
                      to="/path"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 py-2.5 px-4 text-xs font-bold text-white transition"
                    >
                      <span>Return to Curriculum</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
