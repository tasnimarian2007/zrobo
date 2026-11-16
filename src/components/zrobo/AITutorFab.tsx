import { Bot, Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function AITutorFab() {
  return (
    <Link
      to="/tutor"
      aria-label="Open AI Robotics Tutor"
      className="fixed bottom-20 lg:bottom-6 right-5 z-40 flex items-center gap-2 rounded-full border border-blue-500/40 bg-[#0E1524]/95 px-3.5 py-2.5 text-white shadow-[0_8px_25px_rgba(0,0,0,0.6),0_0_15px_rgba(59,130,246,0.25)] backdrop-blur-xl transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-blue-400 hover:bg-[#131E34] hover:shadow-[0_8px_25px_rgba(0,0,0,0.6),0_0_20px_rgba(59,130,246,0.4)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 group select-none"
    >
      <div className="relative">
        <Bot className="h-5 w-5 text-blue-400 group-hover:text-blue-300 transition-colors" />
        <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
        </span>
      </div>
      <span className="text-xs font-semibold tracking-wide text-slate-200 group-hover:text-white hidden sm:inline">
        AI Tutor
      </span>
      <Sparkles className="h-3.5 w-3.5 text-blue-400/80 group-hover:text-blue-300 transition-colors" />
    </Link>
  );
}
