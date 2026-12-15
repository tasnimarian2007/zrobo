import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Rocket,
  Search,
  ChevronDown,
  ChevronLeft,
  PanelLeftOpen,
  Flame,
  Ellipsis,
  Home,
  Workflow,
  Compass,
  Cpu,
  CircuitBoard,
  Box,
  Bot,
  FolderKanban,
  FolderPlus,
  Zap,
  Sparkles,
  Wrench,
  SlidersHorizontal,
  Globe2,
  type LucideIcon,
} from "lucide-react";
import { useProgress } from "@/lib/progress";
import "./GlassySidebar.css";

interface SidebarAction {
  id: string;
  label: string;
  icon: LucideIcon;
  to: string;
}

interface SidebarChild {
  id: string;
  label: string;
  to: string;
}

interface SidebarItem {
  id: string;
  label: string;
  to: string;
  icon: LucideIcon;
  badge?: string;
  children?: SidebarChild[];
  actions: SidebarAction[];
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  {
    id: "home",
    label: "Home",
    to: "/",
    icon: Home,
    actions: [
      { id: "go-roadmap", label: "Roadmap", icon: Workflow, to: "/roadmap" },
      { id: "go-lab", label: "Circuit Lab", icon: CircuitBoard, to: "/lab" },
      { id: "go-tutor", label: "Sensei AI", icon: Bot, to: "/tutor" },
    ],
  },
  {
    id: "roadmap",
    label: "Roadmap",
    to: "/roadmap",
    icon: Workflow,
    badge: "LIVE",
    actions: [
      { id: "go-path", label: "Curriculum", icon: Compass, to: "/path" },
      { id: "go-lab", label: "Circuit Lab", icon: CircuitBoard, to: "/lab" },
      { id: "go-zproject", label: "Z Project", icon: FolderKanban, to: "/zproject" },
    ],
  },
  {
    id: "curriculum",
    label: "Curriculum",
    to: "/path",
    icon: Compass,
    badge: "22 Ch",
    actions: [
      { id: "go-components", label: "Components", icon: Cpu, to: "/components" },
      { id: "go-roadmap", label: "Roadmap", icon: Workflow, to: "/roadmap" },
      { id: "go-tutor", label: "AI Tutor", icon: Bot, to: "/tutor" },
    ],
  },
  {
    id: "components",
    label: "Components",
    to: "/components",
    icon: Cpu,
    actions: [
      { id: "go-lab", label: "Circuit Lab", icon: CircuitBoard, to: "/lab" },
      { id: "go-3d", label: "3D Studio", icon: Box, to: "/playground" },
      { id: "go-zproject", label: "Z Project", icon: FolderKanban, to: "/zproject" },
    ],
  },
  {
    id: "lab",
    label: "Circuit Lab",
    to: "/lab",
    icon: CircuitBoard,
    badge: "Sim",
    actions: [
      { id: "go-z-circuit", label: "Z Circuit Sim", icon: Cpu, to: "/z-circuit" },
      { id: "go-comp-sim", label: "Component Sim", icon: SlidersHorizontal, to: "/component-simulation" },
      { id: "go-3d", label: "3D Studio", icon: Box, to: "/playground" },
      { id: "go-tutor", label: "AI Tutor", icon: Bot, to: "/tutor" },
    ],
  },
  {
    id: "z-circuit",
    label: "Z Circuit Sim",
    to: "/z-circuit",
    icon: Cpu,
    badge: "NEW",
    actions: [
      { id: "go-lab", label: "Circuit Lab", icon: CircuitBoard, to: "/lab" },
      { id: "go-comp-sim", label: "Component Sim", icon: SlidersHorizontal, to: "/component-simulation" },
      { id: "go-tutor", label: "AI Tutor", icon: Bot, to: "/tutor" },
    ],
  },
  {
    id: "component-simulation",
    label: "Component Sim",
    to: "/component-simulation",
    icon: SlidersHorizontal,
    badge: "NEW",
    actions: [
      { id: "go-lab", label: "Circuit Lab", icon: CircuitBoard, to: "/lab" },
      { id: "go-components", label: "Components", icon: Cpu, to: "/components" },
      { id: "go-3d", label: "3D Studio", icon: Box, to: "/playground" },
    ],
  },
  {
    id: "studio",
    label: "3D Studio",
    to: "/playground",
    icon: Box,
    badge: "3D",
    actions: [
      { id: "go-robo-pg", label: "Robo Playground", icon: Zap, to: "/robo-playground" },
      { id: "go-lab", label: "Circuit Lab", icon: CircuitBoard, to: "/lab" },
      { id: "go-zproject", label: "Z Project", icon: FolderKanban, to: "/zproject" },
    ],
  },
  {
    id: "robo-playground",
    label: "Robo Playground",
    to: "/robo-playground",
    icon: Zap,
    badge: "SIM",
    actions: [
      { id: "go-lab", label: "Circuit Lab", icon: CircuitBoard, to: "/lab" },
      { id: "go-3d", label: "3D Studio", icon: Box, to: "/playground" },
      { id: "go-tutor", label: "AI Tutor", icon: Bot, to: "/tutor" },
    ],
  },
  {
    id: "tutor",
    label: "AI Tutor",
    to: "/tutor",
    icon: Bot,
    actions: [
      { id: "go-zproject", label: "Z Project", icon: FolderKanban, to: "/zproject" },
      { id: "go-path", label: "Curriculum", icon: Compass, to: "/path" },
      { id: "go-lab", label: "Circuit Lab", icon: CircuitBoard, to: "/lab" },
    ],
  },
  {
    id: "zproject",
    label: "Z Project",
    to: "/zproject",
    icon: FolderKanban,
    badge: "NEW",
    children: [
      {
        id: "zproject-obstacle-avoiding",
        label: "01 · Obstacle Avoiding",
        to: "/zproject-obstacle-avoiding",
      },
      {
        id: "zproject-line-following",
        label: "02 · Line Following",
        to: "/zproject-line-following",
      },
      {
        id: "zproject-bluetooth-rc",
        label: "03 · Bluetooth RC Car",
        to: "/zproject-bluetooth-rc",
      },
    ],
    actions: [
      {
        id: "open-p1",
        label: "01 · Obstacle Robot",
        icon: Wrench,
        to: "/zproject-obstacle-avoiding",
      },
      {
        id: "open-p2",
        label: "02 · Line Follower",
        icon: Zap,
        to: "/zproject-line-following",
      },
      {
        id: "open-p3",
        label: "03 · Bluetooth RC Car",
        icon: Cpu,
        to: "/zproject-bluetooth-rc",
      },
      { id: "go-tutor", label: "Ask Sensei", icon: Sparkles, to: "/tutor" },
    ],
  },
  {
    id: "connect",
    label: "ZRobo Connect",
    to: "/connect",
    icon: Globe2,
    badge: "NEW",
    actions: [
      { id: "go-zproject", label: "Z Project", icon: FolderKanban, to: "/zproject" },
      { id: "go-tutor", label: "AI Tutor", icon: Bot, to: "/tutor" },
      { id: "go-home", label: "Home", icon: Home, to: "/" },
    ],
  },
];

const STORAGE_KEY = "zrobo-sidebar-collapsed";
const TOTAL_LESSONS = 104;

function readCollapsed() {
  if (typeof window === "undefined") return false;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) return saved === "1";
  } catch {
    /* storage can be blocked */
  }
  return window.innerWidth < 1024;
}

function trackGlow(e: React.MouseEvent<HTMLElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - box.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - box.top}px`);
}

function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span className="gs-tip" role="presentation">
      {children}
    </span>
  );
}

export function SidebarNav({ lightTheme: _lightTheme = false }: { lightTheme?: boolean }) {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { completed, gems, userId } = useProgress();

  // SSR-safe initial state; hydrate client-only preferences after mount
  const [collapsed, setCollapsed] = useState(false);
  const [modKey, setModKey] = useState("Ctrl ");
  const [openMenu, setOpenMenu] = useState<string | null>(() =>
    pathname.startsWith("/zproject") ? "zproject" : null
  );
  const [query, setQuery] = useState("");
  const [profileName, setProfileName] = useState("");
  const [profileAvatar, setProfileAvatar] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCollapsed(readCollapsed());
    if (/Mac|iPhone|iPad/.test(navigator.platform)) {
      setModKey("⌘");
    }
    const syncProfile = () => {
      setProfileName(localStorage.getItem("zrobo:profile_name") || "");
      setProfileAvatar(localStorage.getItem("zrobo:profile_avatar") || "");
    };
    syncProfile();
    window.addEventListener("zrobo:profile_updated", syncProfile);
    window.addEventListener("storage", syncProfile);
    return () => {
      window.removeEventListener("zrobo:profile_updated", syncProfile);
      window.removeEventListener("storage", syncProfile);
    };
  }, []);
  const dockRef = useRef<HTMLDivElement>(null);
  const restRef = useRef<Array<{ el: HTMLElement; center: number; size: number }> | null>(null);
  const toggledAt = useRef(0);

  const activeIndex = SIDEBAR_ITEMS.findIndex((item) => {
    if (item.to === "/") return pathname === "/";
    if (pathname === item.to || pathname.startsWith(`${item.to}/`)) return true;
    return item.children?.some((c) => pathname === c.to) ?? false;
  });
  const activeItem = SIDEBAR_ITEMS[activeIndex] ?? SIDEBAR_ITEMS[0];

  const resetDock = useCallback(() => {
    restRef.current = null;
    dockRef.current?.querySelectorAll<HTMLElement>("[data-dock]").forEach((el) => {
      el.style.removeProperty("--s");
    });
  }, []);

  const toggle = useCallback(
    (next?: boolean) => {
      toggledAt.current = Date.now();
      resetDock();
      setCollapsed((c) => (typeof next === "boolean" ? next : !c));
    },
    [resetDock]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  const openSearch = useCallback(() => {
    toggle(false);
    setTimeout(() => searchRef.current?.focus(), 80);
  }, [toggle]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      const key = e.key.toLowerCase();
      if (key === "b") {
        e.preventDefault();
        toggle();
      }
      if (key === "k") {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, openSearch]);

  const onDockMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!collapsed || Date.now() - toggledAt.current < 600 || !dockRef.current) return;
    if (!restRef.current) {
      restRef.current = Array.from(
        dockRef.current.querySelectorAll<HTMLElement>("[data-dock]")
      ).map((el) => {
        const r = el.getBoundingClientRect();
        return { el, center: r.top + r.height / 2, size: r.height };
      });
    }
    restRef.current.forEach(({ el, center, size }) => {
      const t = Math.max(0, 1 - Math.abs(e.clientY - center) / 110);
      const ease = Math.sin((t * Math.PI) / 2) ** 2;
      el.style.setProperty("--s", `${size * (1 + 0.45 * ease)}px`);
    });
  };

  const handleSearchSubmit = (raw: string) => {
    const q = raw.trim().toLowerCase();
    if (!q) return;
    const allTargets: Array<{ label: string; to: string }> = [
      ...SIDEBAR_ITEMS.map((i) => ({ label: i.label, to: i.to })),
      ...(SIDEBAR_ITEMS.flatMap((i) => i.children ?? [])),
      { label: "about", to: "/about" },
      { label: "user profile", to: "/me" },
    ];
    const match = allTargets.find((t) => t.label.toLowerCase().includes(q));
    if (match) {
      navigate({ to: match.to });
      setQuery("");
    }
  };

  const menuIndex = SIDEBAR_ITEMS.findIndex((i) => i.id === openMenu);
  const menuSize =
    menuIndex > -1 && activeIndex > menuIndex
      ? SIDEBAR_ITEMS[menuIndex].children?.length ?? 0
      : 0;
  const pillY = `calc(${activeIndex} * var(--pitch) + ${menuSize} * var(--sub-h))`;

  const totalLessons = TOTAL_LESSONS;
  const progressPct = Math.min(100, Math.round((completed.size / totalLessons) * 100));
  const ring = 2 * Math.PI * 19;

  const displayName = profileName.trim() || (userId ? "Cadet Engineer" : "Guest Cadet");
  const displaySub = userId ? `${gems} Gems · Active` : "zrobo.os";
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "ZR";

  const renderRows = (ink: boolean) =>
    SIDEBAR_ITEMS.map((item, i) => {
      const Icon = item.icon;
      const isOpen = openMenu === item.id;
      const isActive = i === activeIndex;

      if (ink) {
        return (
          <div className="gs-row" key={item.id}>
            <div
              className={`gs-item${isActive ? " is-active" : ""}`}
              style={{ "--d": i + 2 } as React.CSSProperties}
            >
              <Icon className="gs-item__icon" aria-hidden="true" />
              <span className="gs-fade gs-item__label">{item.label}</span>
              {item.badge ? <span className="gs-badge">{item.badge}</span> : null}
              {item.children ? (
                <ChevronDown className={`gs-fade gs-chevron${isOpen ? " is-open" : ""}`} />
              ) : null}
            </div>
            {item.children && (
              <div
                className="gs-sub"
                style={{ "--n": isOpen ? item.children.length : 0 } as React.CSSProperties}
              />
            )}
          </div>
        );
      }

      return (
        <div className="gs-row" key={item.id}>
          <button
            type="button"
            className={`gs-item${isActive ? " is-active" : ""}`}
            style={{ "--d": i + 2 } as React.CSSProperties}
            onClick={() => {
              navigate({ to: item.to });
              if (item.children) {
                setOpenMenu((m) => (m === item.id ? null : item.id));
              }
            }}
            onMouseMove={trackGlow}
            data-dock
            aria-label={item.label}
            aria-current={isActive ? "page" : undefined}
            aria-expanded={item.children ? isOpen : undefined}
          >
            <Icon className="gs-item__icon" aria-hidden="true" />
            <span className="gs-fade gs-item__label">{item.label}</span>
            {item.badge ? <span className="gs-badge">{item.badge}</span> : null}
            {item.children ? (
              <ChevronDown className={`gs-fade gs-chevron${isOpen ? " is-open" : ""}`} />
            ) : null}
            <Tip>{item.label}</Tip>
          </button>
          {item.children && (
            <div
              className="gs-sub"
              style={{ "--n": isOpen ? item.children.length : 0 } as React.CSSProperties}
            >
              {item.children.map((child) => (
                <button
                  type="button"
                  key={child.id}
                  className={`gs-sub__item${pathname === child.to ? " is-current" : ""}`}
                  tabIndex={isOpen && !collapsed ? 0 : -1}
                  onClick={() => navigate({ to: child.to })}
                >
                  {child.label}
                </button>
              ))}
            </div>
          )}
        </div>
      );
    });

  return (
    <div className="hidden lg:block shrink-0 sticky top-[4.5rem] self-start ml-3 my-3 z-30">
      <aside
        className={`gs${collapsed ? " is-collapsed" : ""}`}
        aria-label="Primary Sidebar Navigation"
      >
        {/* White action rail */}
        <div className="gs-rail">
          <button
            type="button"
            className="gs-rail__primary"
            aria-label="Open Z Project"
            title="Open Z Project"
            onClick={() => navigate({ to: "/zproject" })}
          >
            <FolderPlus className="h-4 w-4" />
          </button>
          <div className="gs-rail__actions" key={activeItem.id}>
            {activeItem.actions.map(({ id, label, icon: ActionIcon, to }, i) => (
              <button
                type="button"
                key={id}
                style={{ "--d": i } as React.CSSProperties}
                aria-label={label}
                title={label}
                onClick={() => navigate({ to })}
              >
                <ActionIcon className="h-4 w-4" />
              </button>
            ))}
          </div>
          <span className="gs-rail__name" key={`name-${activeItem.id}`}>
            {activeItem.label}
          </span>
        </div>

        <div
          className="gs-main"
          ref={dockRef}
          onMouseMove={onDockMove}
          onMouseLeave={resetDock}
        >
          {/* Brand */}
          <header className="gs-head">
            <button
              type="button"
              className="gs-logo"
              aria-label={collapsed ? "Expand sidebar" : "ZRobo OS home"}
              onClick={() => (collapsed ? toggle(false) : navigate({ to: "/" }))}
            >
              <Rocket className="gs-logo__mark h-5 w-5" />
              <PanelLeftOpen className="gs-logo__open h-5 w-5" />
              <Tip>
                Expand <kbd>{modKey}B</kbd>
              </Tip>
            </button>
            <div className="gs-fade gs-brand" style={{ "--d": 0 } as React.CSSProperties}>
              <strong>ZRobo OS</strong>
              <small>Robotics &amp; Simulation</small>
            </div>
            <button
              type="button"
              className="gs-fade gs-collapse"
              aria-label="Collapse sidebar"
              title={`Collapse (${modKey}B)`}
              onClick={() => toggle(true)}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </header>

          {/* Search */}
          <div
            className="gs-search"
            data-dock
            style={{ "--d": 1 } as React.CSSProperties}
            onClick={() => (collapsed ? openSearch() : searchRef.current?.focus())}
          >
            <button type="button" className="gs-search__btn" aria-label="Search">
              <Search className="h-4 w-4" />
            </button>
            <input
              ref={searchRef}
              className="gs-fade"
              type="text"
              placeholder="Jump to..."
              aria-label="Jump to section"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearchSubmit(query)}
            />
            <kbd className="gs-fade">{modKey}K</kbd>
            <Tip>
              Search <kbd>{modKey}K</kbd>
            </Tip>
          </div>

          {/* Navigation */}
          <nav className="gs-nav">
            {activeIndex > -1 && (
              <span
                className="gs-pill"
                style={{ "--y": pillY } as React.CSSProperties}
                aria-hidden="true"
              />
            )}
            {renderRows(false)}
            {activeIndex > -1 && (
              <div
                className="gs-ink"
                style={{ "--y": pillY } as React.CSSProperties}
                aria-hidden="true"
              >
                {renderRows(true)}
              </div>
            )}
          </nav>

          {/* Goal card */}
          <div className="gs-goal" style={{ "--d": 14 } as React.CSSProperties}>
            <div className="gs-ring">
              <svg viewBox="0 0 44 44" aria-hidden="true">
                <circle cx="22" cy="22" r="19" />
                <circle
                  cx="22"
                  cy="22"
                  r="19"
                  strokeDasharray={ring}
                  strokeDashoffset={ring * (1 - progressPct / 100)}
                />
              </svg>
              <Flame className="h-4 w-4" />
            </div>
            <div className="gs-fade gs-goal__text">
              <strong>Mastery</strong>
              <small>{progressPct}% done</small>
            </div>
            <button
              type="button"
              className="gs-fade gs-goal__btn"
              onClick={() => navigate({ to: "/path" })}
            >
              Focus
            </button>
            <Tip>Mastery: {progressPct}%</Tip>
          </div>

          {/* User */}
          <button
            type="button"
            className="gs-user text-left hover:opacity-90 transition-opacity"
            aria-label="Open User Panel"
            onClick={() => navigate({ to: "/me" })}
          >
            <div className="gs-avatar">
              {profileAvatar ? (
                <img
                  src={profileAvatar}
                  alt={displayName}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <div className="gs-fade gs-user__text" style={{ "--d": 15 } as React.CSSProperties}>
              <strong>{displayName}</strong>
              <small>{displaySub}</small>
            </div>
            <span className="gs-fade gs-user__more" aria-hidden="true">
              <Ellipsis className="h-4 w-4" />
            </span>
            <Tip>{displayName}</Tip>
          </button>
        </div>
      </aside>
    </div>
  );
}
