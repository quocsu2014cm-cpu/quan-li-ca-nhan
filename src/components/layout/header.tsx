"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  Search,
  Bell,
  Plus,
  Sun,
  Moon,
  CheckSquare,
  Target,
  Trophy,
  BookOpen,
  Library,
  Flame,
  Sparkles,
} from "lucide-react";

const QUICK_ADD_OPTIONS = [
  { label: "New Task (Công việc)", icon: CheckSquare, color: "text-blue-600" },
  { label: "New Goal (Mục tiêu)", icon: Target, color: "text-teal-600" },
  { label: "New Achievement (Thành tích)", icon: Trophy, color: "text-amber-600" },
  { label: "New Journal (Nhật ký)", icon: BookOpen, color: "text-purple-600" },
  { label: "New Knowledge (Tri thức)", icon: Library, color: "text-indigo-600" },
  { label: "New Habit (Thói quen)", icon: Flame, color: "text-rose-600" },
];

export function Header() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [openQuickAdd, setOpenQuickAdd] = useState(false);

  useEffect(() => setMounted(true), []);

  const handleQuickAdd = (label: string) => {
    setOpenQuickAdd(false);
    toast.info(`Đã chọn: ${label}`, {
      description: "Form nhập liệu thực tế sẽ được kích hoạt ở Giai đoạn 4.",
    });
  };

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md">
      <div className="flex items-center justify-between h-full px-4 lg:px-8 gap-3">
        {/* Logo mobile */}
        <div className="flex items-center gap-2 lg:hidden">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#0f4c81] text-white">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm text-slate-900 dark:text-white">
            PERSONAL HUB
          </span>
        </div>

        {/* Tìm kiếm nhanh */}
        <div className="hidden md:flex items-center flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3" />
          <input
            type="text"
            placeholder="Tìm kiếm nhanh công việc, mục tiêu, nhật ký..."
            className="w-full h-9 pl-9 pr-4 rounded-xl bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-[#0f4c81] dark:focus:border-teal-500 text-sm outline-none transition-colors"
          />
        </div>

        {/* Các nút thao tác phải */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Quick Add */}
          <div className="relative">
            <button
              onClick={() => setOpenQuickAdd(!openQuickAdd)}
              className="flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#0f4c81] hover:bg-[#0d3f6b] text-white text-sm font-medium shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Quick Add</span>
            </button>

            {openQuickAdd && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setOpenQuickAdd(false)}
                />
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-40">
                  <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Tạo mới nhanh
                  </div>
                  {QUICK_ADD_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.label}
                        onClick={() => handleQuickAdd(opt.label)}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Icon className={`w-4 h-4 ${opt.color}`} />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Dark / Light Mode */}
          {mounted && (
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title="Chuyển giao diện Sáng / Tối"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          )}

          {/* Thông báo */}
          <button
            onClick={() => toast.info("Hiện không có thông báo mới.")}
            className="relative flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            title="Thông báo"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-teal-500" />
          </button>

          {/* Avatar */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <div className="w-9 h-9 rounded-full bg-[#0f4c81] text-white flex items-center justify-center font-semibold text-sm">
              NS
            </div>
            <div className="hidden xl:block text-left leading-tight">
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Nguyễn Quốc Sự
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Admin
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}