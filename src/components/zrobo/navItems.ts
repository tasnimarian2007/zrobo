import {
  Home,
  Workflow,
  Compass,
  Cpu,
  CircuitBoard,
  Box,
  Bot,
  User,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavItem {
  icon: LucideIcon;
  label: string;
  sublabel: string;
  to: string;
  badge?: string;
  badgeTone?: "blue" | "cyan" | "emerald" | "amber";
  isPill?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  {
    icon: Home,
    label: "Home",
    sublabel: "Command & Launchpad",
    to: "/",
  },
  {
    icon: Workflow,
    label: "Roadmap",
    sublabel: "Interactive Node Tree",
    to: "/roadmap",
    badge: "LIVE",
    badgeTone: "cyan",
  },
  {
    icon: Compass,
    label: "Curriculum",
    sublabel: "18 Chapters & Tracks",
    to: "/path",
    badge: "18 Ch",
    badgeTone: "blue",
  },
  {
    icon: Cpu,
    label: "Components",
    sublabel: "Hardware & Lectures",
    to: "/components",
  },
  {
    icon: CircuitBoard,
    label: "Circuit Lab",
    sublabel: "Ohm's Law & Simulation",
    to: "/lab",
    badge: "Sim",
    badgeTone: "emerald",
    isPill: true,
  },
  {
    icon: Box,
    label: "3D Studio",
    sublabel: "Model Viewer & Assembly",
    to: "/playground",
    badge: "3D",
    badgeTone: "cyan",
  },
  {
    icon: Bot,
    label: "AI Neural Tutor",
    sublabel: "Hardware & Kinematics AI",
    to: "/tutor",
    badge: "Active",
    badgeTone: "blue",
  },
  {
    icon: User,
    label: "User Panel",
    sublabel: "Profile & Telemetry",
    to: "/me",
    badge: "Profile",
    badgeTone: "emerald",
  },
];
