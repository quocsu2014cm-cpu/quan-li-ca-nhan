import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  Target,
  Trophy,
  BookOpen,
  Library,
  Flame,
  BarChart3,
  Settings,
} from "lucide-react";

export const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Calendar", href: "/calendar", icon: CalendarDays },
  { label: "Daily Tasks", href: "/tasks", icon: CheckSquare },
  { label: "My Goals", href: "/goals", icon: Target },
  { label: "Achievements", href: "/achievements", icon: Trophy },
  { label: "My Journal", href: "/journal", icon: BookOpen },
  { label: "Knowledge Hub", href: "/knowledge", icon: Library },
  { label: "Habit Tracker", href: "/habits", icon: Flame },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
];

export const MOBILE_NAV_ITEMS = [
  { label: "Tổng quan", href: "/dashboard", icon: LayoutDashboard },
  { label: "Công việc", href: "/tasks", icon: CheckSquare },
  { label: "Mục tiêu", href: "/goals", icon: Target },
  { label: "Thói quen", href: "/habits", icon: Flame },
  { label: "Cài đặt", href: "/settings", icon: Settings },
];