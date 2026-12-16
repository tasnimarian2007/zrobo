import { createFileRoute, Link } from "@tanstack/react-router";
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
  ImagePlus,
  Paperclip,
  FileText,
  X,
  History,
  Trash2,
  Plus,
} from "lucide-react";
import { askTutor } from "@/lib/tutor.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/tutor")({
  head: () => ({ meta: [{ title: "AI Neural Tutor Terminal — ZRobo" }] }),
  component: TutorPage,
});

interface TutorAttachment {
  kind: "image" | "file";
  name: string;
  mimeType: string;
  size: number;
  dataUrl?: string;
  textContent?: string;
}

interface Msg {
  role: "ai" | "me";
  text: string;
  attachments?: TutorAttachment[];
}

interface TutorSession {
  id: string;
  title: string;
  updatedAt: string;
  msgs: Msg[];
}

const TUTOR_SESSIONS_KEY = "zrobo:tutor:sessions:v1";

function createNewSession(): TutorSession {
  return {
    id: `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    title: "New Engineering Session",
    updatedAt: new Date().toISOString(),
    msgs: STARTER,
  };
}

function loadSavedSessions(): TutorSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(TUTOR_SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TutorSession[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistSessions(sessions: TutorSession[]) {
  if (typeof window === "undefined") return;
  try {
    // Strip large base64 dataUrls before saving to localStorage to avoid quota overflow
    const compact = sessions.slice(0, 30).map((s) => ({
      ...s,
      msgs: s.msgs.map((m) => ({
        ...m,
        attachments: m.attachments?.map((a) => ({
          ...a,
          dataUrl: undefined,
          textContent: a.textContent?.slice(0, 500),
        })),
      })),
    }));
    localStorage.setItem(TUTOR_SESSIONS_KEY, JSON.stringify(compact));
  } catch {
    // Ignore storage quota errors
  }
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

const INITIAL_SSR_SESSION: TutorSession = {
  id: "sess-initial",
  title: "New Engineering Session",
  updatedAt: "2026-01-01T00:00:00.000Z",
  msgs: STARTER,
};

function TutorPage() {
  const [sessions, setSessions] = useState<TutorSession[]>([INITIAL_SSR_SESSION]);
  const [activeSessionId, setActiveSessionId] = useState<string>(INITIAL_SSR_SESSION.id);

  useEffect(() => {
    const saved = loadSavedSessions();
    if (saved.length > 0) {
      setSessions(saved);
      setActiveSessionId(saved[0].id);
    }
  }, []);

  // Ensure activeSessionId always points to a valid session
  const activeSession =
    sessions.find((s) => s.id === activeSessionId) ?? sessions[0];
  const msgs = activeSession?.msgs ?? STARTER;

  const setMsgsForActive = (updater: (prev: Msg[]) => Msg[]) => {
    setSessions((prev) => {
      const targetId = activeSession?.id ?? prev[0]?.id;
      const next = prev.map((s) => {
        if (s.id !== targetId) return s;
        const nextMsgs = updater(s.msgs);
        const firstUserMsg = nextMsgs.find((m) => m.role === "me")?.text;
        const nextTitle = firstUserMsg
          ? firstUserMsg.slice(0, 42) + (firstUserMsg.length > 42 ? "…" : "")
          : s.title;
        return {
          ...s,
          title: nextTitle,
          updatedAt: new Date().toISOString(),
          msgs: nextMsgs,
        };
      });
      persistSessions(next);
      return next;
    });
  };

  const [input, setInput] = useState("");
  const [pendingAttachments, setPendingAttachments] = useState<TutorAttachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const callTutor = useServerFn(askTutor);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  async function processFiles(fileList: FileList | File[]) {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const added: TutorAttachment[] = [];
    for (const file of incoming) {
      if (pendingAttachments.length + added.length >= 6) {
        toast.warning("Maximum 6 attachments per message.");
        break;
      }
      if (file.size > 6 * 1024 * 1024) {
        toast.error(`"${file.name}" exceeds 6 MB limit.`);
        continue;
      }

      if (file.type.startsWith("image/")) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result ?? ""));
          reader.onerror = () => reject(new Error("Failed to read image"));
          reader.readAsDataURL(file);
        });
        added.push({
          kind: "image",
          name: file.name,
          mimeType: file.type || "image/png",
          size: file.size,
          dataUrl,
        });
      } else if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result ?? ""));
          reader.onerror = () => reject(new Error("Failed to read PDF"));
          reader.readAsDataURL(file);
        });
        added.push({
          kind: "file",
          name: file.name,
          mimeType: "application/pdf",
          size: file.size,
          dataUrl,
        });
      } else {
        const text = await file.text();
        added.push({
          kind: "file",
          name: file.name,
          mimeType: file.type || "text/plain",
          size: file.size,
          textContent: text.slice(0, 55_000),
        });
      }
    }

    if (added.length > 0) {
      setPendingAttachments((prev) => [...prev, ...added]);
    }
  }

  async function handleSend(textToSend?: string) {
    const q = (textToSend ?? input).trim();
    const atts = textToSend ? [] : pendingAttachments;
    if ((!q && atts.length === 0) || loading) return;

    setInput("");
    if (!textToSend) setPendingAttachments([]);
    const displayText = q || `Inspect ${atts.length} attached file(s)`;
    const newMsgs: Msg[] = [...msgs, { role: "me", text: displayText, attachments: atts }];
    setMsgsForActive(() => newMsgs);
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
          attachments: atts.map((a) => ({
            kind: a.kind,
            name: a.name,
            mimeType: a.mimeType,
            dataUrl: a.dataUrl,
            textContent: a.textContent,
          })),
        },
      });

      if (res.error) {
        setMsgsForActive((m) => [
          ...m,
          { role: "ai", text: `Neural Co-pilot Error: ${res.error}` },
        ]);
      } else {
        setMsgsForActive((m) => [...m, { role: "ai", text: res.reply }]);
      }
    } catch {
      setMsgsForActive((m) => [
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

  const handleNewSession = () => {
    const fresh = createNewSession();
    setSessions((prev) => {
      const next = [fresh, ...prev];
      persistSessions(next);
      return next;
    });
    setActiveSessionId(fresh.id);
    setPendingAttachments([]);
    toast.success("Started new session");
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      const next = filtered.length > 0 ? filtered : [createNewSession()];
      persistSessions(next);
      if (activeSession?.id === id) {
        setActiveSessionId(next[0].id);
      }
      return next;
    });
    toast.info("Session deleted");
  };

  const handleReset = () => {
    setMsgsForActive(() => STARTER);
    toast.info("Current session cleared");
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

            {/* Session History Log */}
            <div className="rounded-2xl border border-cyan-500/20 bg-[#060C1A]/85 p-5 backdrop-blur-xl shadow-lg">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <h2 className="text-xs font-mono uppercase font-bold text-cyan-400 flex items-center gap-2 tracking-wider">
                  <History className="h-3.5 w-3.5 text-cyan-400" />
                  Session History Log
                </h2>
                <button
                  type="button"
                  onClick={handleNewSession}
                  disabled={loading}
                  className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-mono font-bold text-cyan-300 hover:bg-cyan-500/25 transition-colors disabled:opacity-50"
                >
                  <Plus className="h-3 w-3" />
                  New Chat
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-2">
                Select any past session to continue, or delete sessions you no longer need:
              </p>

              <div className="mt-3 max-h-[420px] overflow-y-auto space-y-2 pr-1">
                {sessions.map((sess) => {
                  const isActive = sess.id === activeSession?.id;
                  const userMsgCount = sess.msgs.filter((m) => m.role === "me").length;
                  return (
                    <div
                      key={sess.id}
                      onClick={() => {
                        if (!loading) setActiveSessionId(sess.id);
                      }}
                      className={`group flex items-center justify-between gap-2 rounded-xl border p-3 text-xs cursor-pointer transition-all ${isActive
                          ? "border-cyan-400/60 bg-cyan-950/40 text-white shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                          : "border-white/[0.06] bg-black/40 text-slate-300 hover:border-cyan-400/40 hover:bg-cyan-950/20"
                        }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold">{sess.title}</div>
                        <div className="mt-0.5 text-[10px] font-mono text-slate-500">
                          {userMsgCount} {userMsgCount === 1 ? "prompt" : "prompts"} •{" "}
                          {new Date(sess.updatedAt).toLocaleDateString()}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteSession(sess.id);
                        }}
                        title="Delete session"
                        aria-label={`Delete ${sess.title}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-400 transition-colors shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: MAIN CHAT STREAM & COMMAND CONSOLE (8 cols) */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files?.length) {
                void processFiles(e.dataTransfer.files);
              }
            }}
            className={`lg:col-span-8 flex flex-col h-[750px] rounded-2xl border bg-[#060C1A]/90 backdrop-blur-xl shadow-[0_0_40px_rgba(6,182,212,0.12)] overflow-hidden transition-colors ${isDragging ? "border-cyan-400 ring-2 ring-cyan-400/30" : "border-cyan-500/25"
              }`}
          >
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
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-sm ${m.role === "ai"
                      ? "border-cyan-500/40 bg-cyan-950/40 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                      : "border-slate-700 bg-slate-800 text-slate-300"
                      }`}
                  >
                    {m.role === "ai" ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`group relative max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed backdrop-blur-md shadow-md ${m.role === "ai"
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

                    {/* Attachments */}
                    {m.attachments && m.attachments.length > 0 && (
                      <div className="mb-2.5 flex flex-wrap gap-2">
                        {m.attachments.map((att, aIdx) =>
                          att.kind === "image" && att.dataUrl ? (
                            <img
                              key={aIdx}
                              src={att.dataUrl}
                              alt={att.name}
                              className="max-h-44 rounded-lg border border-white/15 object-contain bg-black/40"
                            />
                          ) : (
                            <div
                              key={aIdx}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs font-mono text-cyan-200"
                            >
                              <FileText className="h-3.5 w-3.5 text-cyan-400" />
                              <span>{att.name}</span>
                            </div>
                          )
                        )}
                      </div>
                    )}

                    {/* Text Body */}
                    <div className="space-y-2 text-xs sm:text-sm font-sans">
                      <FormattedMessage text={m.text} />
                    </div>
                    {m.role === "ai" &&
                      (m.text.startsWith("Neural Co-pilot Error:") ||
                        m.text.startsWith("Communication timeout")) && (
                        <div className="mt-3">
                          <button
                            type="button"
                            disabled={loading}
                            onClick={() => {
                              const prevUser = [...msgs.slice(0, i)]
                                .reverse()
                                .find((x) => x.role === "me");
                              if (prevUser) {
                                void handleSend(prevUser.text);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-mono font-medium text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-50 transition"
                          >
                            Retry transmission
                          </button>
                        </div>
                      )}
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
              className="border-t border-white/[0.08] bg-black/50 p-4 space-y-2.5"
            >
              {pendingAttachments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {pendingAttachments.map((att, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 rounded-lg border border-cyan-500/30 bg-[#0A1226] px-2.5 py-1.5 text-xs text-slate-200"
                    >
                      {att.kind === "image" && att.dataUrl ? (
                        <img
                          src={att.dataUrl}
                          alt={att.name}
                          className="h-7 w-7 rounded object-cover"
                        />
                      ) : (
                        <FileText className="h-4 w-4 text-cyan-400 shrink-0" />
                      )}
                      <span className="max-w-[140px] truncate font-mono text-[11px]">
                        {att.name}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingAttachments((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-slate-400 hover:text-rose-400"
                        aria-label={`Remove ${att.name}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#030610] px-3 py-2.5 focus-within:border-cyan-500/60 focus-within:shadow-[0_0_15px_rgba(6,182,212,0.2)] transition-all">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) void processFiles(e.target.files);
                    e.target.value = "";
                  }}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,.md,.ino,.cpp,.c,.h,.py,.js,.ts,.tsx,.json,.csv,.yaml,.yml,.log,image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) void processFiles(e.target.files);
                    e.target.value = "";
                  }}
                />

                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  disabled={loading}
                  title="Upload Photo / Circuit Image"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-cyan-400 transition-colors"
                >
                  <ImagePlus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  title="Attach File (PDF, .ino, .cpp, .py, .txt, .json...)"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-cyan-400 transition-colors"
                >
                  <Paperclip className="h-4 w-4" />
                </button>

                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onPaste={(e) => {
                    const files = e.clipboardData?.files;
                    if (files && files.length > 0) {
                      e.preventDefault();
                      void processFiles(files);
                    }
                  }}
                  placeholder="Ask any robotics question, or upload/paste a circuit photo or code file..."
                  disabled={loading}
                  className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || (!input.trim() && pendingAttachments.length === 0)}
                  className="btn-neon-primary grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[#030610] font-bold transition-all disabled:opacity-40"
                  aria-label="Transmit"
                >
                  <Send className="h-3.5 w-3.5 text-[#030610]" />
                </button>
              </div>
              <p className="text-center text-[10px] text-slate-500 font-mono">
                Upload photos, PDFs, or code files (.ino, .py, .cpp) • Drag &amp; drop or <kbd className="rounded border border-white/[0.08] bg-black/40 px-1 py-0.5 text-[9px]">Ctrl+V</kbd> images • <kbd className="rounded border border-white/[0.08] bg-black/40 px-1 py-0.5 text-[9px]">Enter</kbd> to transmit
              </p>
            </form>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function FormattedMessage({ text }: { text: string }) {
  // Split fenced code blocks ```lang ... ```
  const segments = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5">
      {segments.map((seg, idx) => {
        if (seg.startsWith("```") && seg.endsWith("```")) {
          const inner = seg.slice(3, -3);
          const firstNewline = inner.indexOf("\n");
          const lang = firstNewline !== -1 ? inner.slice(0, firstNewline).trim() : "";
          const code = firstNewline !== -1 ? inner.slice(firstNewline + 1) : inner;

          return (
            <div key={idx} className="overflow-hidden rounded-xl border border-cyan-500/25 bg-[#040812] shadow-inner">
              {lang && (
                <div className="border-b border-white/[0.06] bg-white/[0.03] px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                  {lang}
                </div>
              )}
              <pre className="overflow-x-auto p-3 text-xs font-mono leading-relaxed text-cyan-100">
                <code>{code.trimEnd()}</code>
              </pre>
            </div>
          );
        }

        // Render lines for headings, bullets, and paragraphs
        const lines = seg.split("\n");
        return (
          <div key={idx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return <div key={lIdx} className="h-1" />;

              if (trimmed.startsWith("### ")) {
                return (
                  <h4 key={lIdx} className="pt-1 text-xs sm:text-sm font-bold text-cyan-300 font-display">
                    {renderInline(trimmed.slice(4))}
                  </h4>
                );
              }
              if (trimmed.startsWith("## ")) {
                return (
                  <h3 key={lIdx} className="pt-1 text-sm sm:text-base font-bold text-white font-display">
                    {renderInline(trimmed.slice(3))}
                  </h3>
                );
              }
              if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-1">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                    <span className="text-slate-200">{renderInline(trimmed.slice(2))}</span>
                  </div>
                );
              }
              return (
                <p key={lIdx} className="text-slate-200 leading-relaxed">
                  {renderInline(trimmed)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function renderInline(line: string) {
  const tokens = line.split(/(\*\*.*?\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**") && tok.length > 4) {
      return (
        <strong key={i} className="font-bold text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith("`") && tok.endsWith("`") && tok.length > 2) {
      return (
        <code key={i} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-cyan-300">
          {tok.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (href.startsWith("/")) {
        return (
          <Link
            key={i}
            to={href}
            className="inline-flex items-center gap-1 font-semibold text-cyan-300 underline decoration-cyan-500/50 underline-offset-2 hover:text-cyan-200"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={i}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-cyan-300 underline decoration-cyan-500/50 underline-offset-2 hover:text-cyan-200"
        >
          {label}
        </a>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}
