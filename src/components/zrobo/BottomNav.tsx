import { Home, Workflow, Map, Cpu, Box, Bot, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useRef, useEffect, useState } from "react";

const ITEMS: { icon: LucideIcon; label: string; to: string }[] = [
  { icon: Home, label: "Home", to: "/" },
  { icon: Workflow, label: "Roadmap", to: "/roadmap" },
  { icon: Map, label: "Path", to: "/path" },
  { icon: Cpu, label: "Lab", to: "/lab" },
  { icon: Box, label: "3D", to: "/playground" },
  { icon: Bot, label: "Tutor", to: "/tutor" },
  { icon: User, label: "User Panel", to: "/me" },
];

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navRef = useRef<HTMLUListElement>(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });

  const activeIndex = ITEMS.findIndex(({ to }) =>
    to === "/" ? pathname === "/" : pathname.startsWith(to),
  );

  useEffect(() => {
    if (!navRef.current || activeIndex < 0) return;
    const items = navRef.current.querySelectorAll<HTMLLIElement>("li");
    const el = items[activeIndex];
    if (el) {
      const navRect = navRef.current.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      setIndicator({
        left: elRect.left - navRect.left,
        width: elRect.width,
      });
    }
  }, [activeIndex, pathname]);

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-3 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-lg -translate-x-1/2 rounded-2xl border border-white/[0.08] bg-[#0A0E17]/90 px-1.5 py-1.5 backdrop-blur-xl shadow-2xl"
    >
      <ul ref={navRef} className="relative flex items-center justify-between">
        {/* Subtle sliding active highlight pill */}
        {indicator.width > 0 && (
          <li
            className="pointer-events-none absolute top-0 h-full rounded-xl transition-all duration-300 ease-out"
            style={{
              left: indicator.left,
              width: indicator.width,
              background: "rgba(59, 130, 246, 0.12)",
              border: "1px solid rgba(59, 130, 246, 0.25)",
            }}
            aria-hidden
          />
        )}

        {ITEMS.map(({ icon: Icon, label, to }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <li key={label} className="relative flex-1">
              <Link
                to={to}
                className={`flex w-full flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition-all duration-150 select-none active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  active ? "text-blue-400 font-bold" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Icon className={`h-4 w-4 transition-transform duration-150 ${active ? "scale-105" : ""}`} />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
