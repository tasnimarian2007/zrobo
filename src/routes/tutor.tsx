import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AppShell } from "@/components/zrobo/AppShell";
import {
  Send,
  Sparkles,
  Bot,
  User,
  RotateCcw,
  Terminal,
  Zap,
  Cpu,
  Layers,
  Radio,
  Copy,
  Check,
  Code2,
} from "lucide-react";
import { askTutor } from "@/lib/tutor.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/tutor")({
  head: () => ({ meta: [{ title: "AI Neural Tutor Terminal — ZRobo" }] }),
  component: TutorPage,
});

interface Msg {
  role: "ai" | "me";
  text: string;
}

const STARTER: Msg[] = [
  {
    role: "ai",
    text: "Greetings, Cadet. I am your ZRobo Neural Engineering Co-pilot. I specialize in embedded hardware, electronic circuit analysis, kinematics, C++ microcontroller firmware, and ROS 2 robotics architecture.\n\nHow can I assist your engineering session today?",
  },
];

const SUGGESTIONS = [
  {
    label: "Ohm's Law & Resistor Sizing",
    prompt: "How do I calculate the current limiting resistor value for an LED running on 5V with a 2V forward drop at 20mA?",
  },
  {
    label: "PID Tuning Explained",
    prompt: "Explain how Proportional, Integral, and Derivative gains work together in a motor speed control loop with real-world analogies.",
  },
  {
    label: "I2C vs SPI vs UART",
    prompt: "What are the core electrical and speed differences between I2C, SPI, and UART when wiring sensor peripherals?",
  },
  {
    label: "3-DOF Arm Kinematics",
    prompt: "What is the difference between Forward Kinematics and Inverse Kinematics for a 3-axis robotic manipulator?",
  },
  {
    label: "ROS 2 Architecture",
    prompt: "How do ROS 2 Nodes, Topics, Services, and Action Servers differ in an autonomous mobile robot pipeline?",
  },
];

function TutorPage() {
  const [msgs, setMsgs] = useState<Msg[]>(STARTER);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const callTutor = useServerFn(askTutor);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  async function handleSend(textToSend?: string) {
    const q = (textToSend ?? input).trim();
    if (!q || loading) return;

    setInput("");
    const newMsgs: Msg[] = [...msgs, { role: "me", text: q }];
    setMsgs(newMsgs);
    setLoading(true);

    try {
      const history = newMsgs.map((m) => ({
        role: m.role === "ai" ? ("model" as const) : ("user" as const),
        text: m.text,
      }));

      const res = await callTutor({
        data: {
          message: q,
          history: history.slice(0, -1),
        },
      });

      if (res.error) {
        setMsgs((m) => [
          ...m,
          { role: "ai", text: `Neural Co-pilot Error: ${res.error}` },
        ]);
      } else {
        setMsgs((m) => [...m, { role: "ai", text: res.reply }]);
      }
    } catch {
      setMsgs((m) => [
        ...m,
        { role: "ai", text: "Communication timeout with the Neural Server. Please retry your transmission." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success("Message copied to clipboard");
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleReset = () => {
    setMsgs(STARTER);
    toast.info("Terminal session reset");
  };

  return (
    <AppShell customTitle="Neural Tutor AI Terminal" customCategory="Engineering Mentor">
      <div className="space-y-6 pb-16">
        {/* Terminal Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-5 backdrop-blur-xl shadow-xl">
          <div className="flex items-center gap-3.5">
            <div className="grid h-11 w-11 place-items-center rounded-xl border border-blue-500/30 bg-[#121927] text-blue-400">
              <Bot className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                  Neural Tutor AI Terminal
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[10px] font-mono font-bold text-blue-300">
                  <Radio className="h-2.5 w-2.5 animate-pulse text-blue-400" />
                  ONLINE
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Specialized engineering co-pilot for circuits, embedded C++, kinematics & ROS 2
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 text-xs font-semibold text-slate-400 hover:border-white/[0.15] hover:text-white transition-all"
              title="Clear terminal session"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Session
            </button>
          </div>
        </div>

        {/* Widescreen Multi-Column Desktop Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: TELEMETRY & TACTICAL PROMPTS (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            {/* AI Core Telemetry */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-5 backdrop-blur-xl shadow-lg">
              <h2 className="text-xs font-mono uppercase font-bold text-slate-400 flex items-center gap-2 border-b border-white/[0.08] pb-3 tracking-wider">
                <Cpu className="h-3.5 w-3.5 text-blue-400" />
                Neural Subsystem Telemetry
              </h2>
              <div className="mt-3.5 space-y-2 text-xs font-mono">
                <div className="flex justify-between rounded-lg border border-white/[0.04] bg-black/30 p-2.5">
                  <span className="text-slate-500">Model Engine:</span>
                  <span className="font-semibold text-blue-400">Gemini Robotics OS</span>
                </div>
                <div className="flex justify-between rounded-lg border border-white/[0.04] bg-black/30 p-2.5">
                  <span className="text-slate-500">Knowledge Base:</span>
                  <span className="font-semibold text-slate-200">Hardware + Firmware + ROS 2</span>
                </div>
                <div className="flex justify-between rounded-lg border border-white/[0.04] bg-black/30 p-2.5">
                  <span className="text-slate-500">Telemetry Status:</span>
                  <span className="font-semibold text-emerald-400">Active High</span>
                </div>
              </div>
            </div>

            {/* Tactical Prompt Shortcuts */}
            <div className="rounded-2xl border border-cyan-500/20 bg-[#060C1A]/85 p-5 backdrop-blur-xl shadow-lg">
              <h2 className="text-xs font-mono uppercase font-bold text-cyan-400 flex items-center gap-2 border-b border-white/[0.08] pb-3 tracking-wider">
                <Zap className="h-3.5 w-3.5 text-cyan-400" />
                Quick Tactical Inquiries
              </h2>
              <p className="text-[11px] text-slate-400 mt-2">
                Click any prompt to instantly dispatch it to the neural engine:
              </p>

              <div className="mt-3 space-y-2">
                {SUGGESTIONS.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(item.prompt)}
                    disabled={loading}
                    className="w-full text-left rounded-xl border border-white/[0.06] bg-black/40 p-3 text-xs transition-all duration-200 hover:border-cyan-400/50 hover:bg-cyan-950/30 hover:translate-x-1 group disabled:opacity-50 shadow-sm"
                  >
                    <div className="flex items-center gap-2 font-medium text-slate-300 group-hover:text-cyan-300 transition-colors">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0 group-hover:shadow-[0_0_6px_#00F0FF]" />
                      <span>{item.label}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Circuit Quick Formulas */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0D1118]/90 p-5 backdrop-blur-xl shadow-lg">
              <h2 className="text-xs font-mono uppercase font-bold text-slate-400 flex items-center gap-2 border-b border-white/[0.08] pb-3 tracking-wider">
                <Layers className="h-3.5 w-3.5 text-blue-400" />
                Hardware Formula Sheet
              </h2>
              <div className="mt-3 space-y-2 text-xs font-mono">
                <div className="rounded-lg border border-white/[0.04] bg-black/30 p-2.5">
                  <div className="text-blue-400 font-bold">Ohm's Law</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">V = I × R | I = V / R | R = V / I</div>
                </div>
                <div className="rounded-lg border border-white/[0.04] bg-black/30 p-2.5">
                  <div className="text-slate-200 font-bold">Electrical Power</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">P = V × I = I² × R = V² / R</div>
                </div>
                <div className="rounded-lg border border-white/[0.04] bg-black/30 p-2.5">
                  <div className="text-emerald-400 font-bold">LED Current Limiting</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">R = (V_supply - V_forward) / I_led</div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: MAIN CHAT STREAM & COMMAND CONSOLE (8 cols) */}
          <div className="lg:col-span-8 flex flex-col h-[750px] rounded-2xl border border-cyan-500/25 bg-[#060C1A]/90 backdrop-blur-xl shadow-[0_0_40px_rgba(6,182,212,0.12)] overflow-hidden">
            {/* Stream Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-black/40 px-5 py-3.5 text-xs">
              <span className="font-mono text-cyan-300 flex items-center gap-2">
                <Terminal className="h-3.5 w-3.5 text-cyan-400" />
                ENCRYPTED_COMM_LINK // SECURE_CHANNEL_01
              </span>
              <span className="font-mono text-[11px] text-slate-400 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                {msgs.length} messages logged
              </span>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {msgs.map((m, i) => (
                <div
                  key={i}
                  className={`flex gap-3.5 ${m.role === "ai" ? "items-start" : "items-start flex-row-reverse"}`}
                >
                  {/* Avatar */}
                  <div
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-sm ${
                      m.role === "ai"
                        ? "border-cyan-500/40 bg-cyan-950/40 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                        : "border-slate-700 bg-slate-800 text-slate-300"
                    }`}
                  >
                    {m.role === "ai" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`group relative max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed backdrop-blur-md shadow-md ${
                      m.role === "ai"
                        ? "border border-cyan-500/20 bg-[#0A1226]/80 text-slate-200"
                        : "border border-cyan-500/40 bg-cyan-950/40 text-white ml-auto"
                    }`}
                  >
                    {/* Header with Role & Copy */}
                    <div className="flex items-center justify-between gap-4 mb-1.5 text-[11px] font-mono text-slate-400">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        {m.role === "ai" ? (
                          <>
                            <span className="text-cyan-400">ZRobo</span> Neural Core
                          </>
                        ) : (
                          "Cadet"
                        )}
                      </span>
                      <button
                        onClick={() => handleCopy(m.text, i)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-cyan-400"
                        title="Copy message"
                      >
                        {copiedIndex === i ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    </div>

                    {/* Text Body */}
                    <div className="space-y-2 whitespace-pre-wrap text-xs sm:text-sm font-sans">
                      {m.text}
                    </div>
                  </div>
                </div>
              ))}

              {/* Loading Thinking Indicator */}
              {loading && (
                <div className="flex items-start gap-3.5">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-cyan-500/40 bg-cyan-950/40 text-cyan-400">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="rounded-xl border border-cyan-500/30 bg-[#0A1226] p-3 text-xs font-mono text-cyan-300 flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 animate-spin text-cyan-400" />
                    <span>Neural Co-pilot computing engineering response…</span>
                  </div>
                </div>
              )}

              <div ref={scrollRef} />
            </div>

            {/* Command Input Console Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="border-t border-white/[0.08] bg-black/50 p-4"
            >
              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#030610] px-4 py-2.5 focus-within:border-cyan-500/60 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all">
                <Code2 className="h-4 w-4 text-cyan-500 shrink-0" />
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask any robotics question (e.g. 'How to calculate servo torque?', 'Write Arduino PWM code')..."
                  disabled={loading}
                  className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="btn-neon-primary grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[#030610] font-bold transition-all disabled:opacity-40"
                  aria-label="Transmit"
                >
                  <Send className="h-3.5 w-3.5 text-[#030610]" />
                </button>
              </div>
              <p className="mt-2 text-center text-[10px] text-slate-500 font-mono">
                Press <kbd className="rounded border border-white/[0.08] bg-black/40 px-1 py-0.5 text-[9px]">Enter</kbd> to transmit command
              </p>
            </form>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
