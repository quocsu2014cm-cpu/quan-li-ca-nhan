"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Loader2,
  Target,
} from "lucide-react";

interface DashboardData {
  stats: {
    tasksTotal: number;
    tasksDone: number;
    tasksPending: number;
    goalsTotal: number;
    goalsCompleted: number;
    avgGoalProgress: number;
    habitsTotal: number;
    habitsDoneToday: number;
    journalsTotal: number;
  };
  recentTasks: {
    TaskID: string;
    Title: string;
    Category: string;
    Priority: string;
    DueDate: string;
  }[];
  topGoals: {
    GoalID: string;
    Title: string;
    ProgressPercent: string;
    CurrentValue: string;
    TargetValue: string;
    Unit: string;
  }[];
  latestJournal: {
    JournalID: string;
    Title: string;
    Content: string;
    EntryDate: string;
    Mood: string;
  } | null;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/dashboard");
        const json = await res.json();
        if (res.ok) setData(json);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-slate-400 gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin" /> Đang đồng bộ dữ liệu thật từ Google Sheets...
      </div>
    );
  }

  const stats = data?.stats || {
    tasksTotal: 0,
    tasksDone: 0,
    tasksPending: 0,
    goalsTotal: 0,
    goalsCompleted: 0,
    avgGoalProgress: 0,
    habitsTotal: 0,
    habitsDoneToday: 0,
    journalsTotal: 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Tổng quan PERSONAL HUB
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Dữ liệu được tổng hợp trực tiếp từ Google Sheets của anh
        </p>
      </div>

      {/* 4 Thẻ thống kê chính */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/tasks"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-[#0f4c81] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Công việc</span>
            <CheckCircle2 className="w-5 h-5 text-[#0f4c81] dark:text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {stats.tasksDone}/{stats.tasksTotal}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Còn {stats.tasksPending} việc chưa xong
          </p>
        </Link>

        <Link
          href="/goals"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-[#0f4c81] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Mục tiêu</span>
            <Target className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {stats.avgGoalProgress}%
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Hoàn thành {stats.goalsCompleted}/{stats.goalsTotal} mục tiêu
          </p>
        </Link>

        <Link
          href="/habits"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-[#0f4c81] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Thói quen hôm nay</span>
            <Flame className="w-5 h-5 text-orange-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {stats.habitsDoneToday}/{stats.habitsTotal}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Đã check-in trong ngày
          </p>
        </Link>

        <Link
          href="/journal"
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-[#0f4c81] transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Nhật ký</span>
            <BookOpen className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {stats.journalsTotal}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Bài viết đã lưu
          </p>
        </Link>
      </div>

      {/* Khu vực chi tiết 2 cột */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Công việc cần làm */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Công việc cần làm
            </h2>
            <Link
              href="/tasks"
              className="text-xs text-[#0f4c81] dark:text-blue-400 flex items-center gap-1 hover:underline"
            >
              Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data?.recentTasks.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">
              Không có công việc nào đang tồn đọng.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data?.recentTasks.map((t) => (
                <div key={t.TaskID} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {t.Title}
                    </p>
                    <p className="text-xs text-slate-400">
                      {t.Category} {t.DueDate ? `• Hạn: ${t.DueDate}` : ""}
                    </p>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                    {t.Priority === "High"
                      ? "Cao"
                      : t.Priority === "Low"
                      ? "Thấp"
                      : "TB"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tiến độ mục tiêu */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Tiến độ mục tiêu
            </h2>
            <Link
              href="/goals"
              className="text-xs text-[#0f4c81] dark:text-blue-400 flex items-center gap-1 hover:underline"
            >
              Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data?.topGoals.length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">
              Chưa có mục tiêu nào.
            </p>
          ) : (
            <div className="space-y-4">
              {data?.topGoals.map((g) => {
                const pct = Math.min(100, Number(g.ProgressPercent) || 0);
                return (
                  <div key={g.GoalID} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {g.Title}
                      </span>
                      <span className="text-slate-500 shrink-0 ml-2">
                        {g.CurrentValue}/{g.TargetValue} {g.Unit} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          pct >= 100 ? "bg-teal-500" : "bg-[#0f4c81]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Nhật ký gần nhất */}
      {data?.latestJournal && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Nhật ký gần nhất
            </h2>
            <Link
              href="/journal"
              className="text-xs text-[#0f4c81] dark:text-blue-400 flex items-center gap-1 hover:underline"
            >
              Mở Nhật ký <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            {data.latestJournal.Title}{" "}
            <span className="text-xs font-normal text-slate-400">
              • {data.latestJournal.EntryDate} • {data.latestJournal.Mood}
            </span>
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
            {data.latestJournal.Content}
          </p>
        </div>
      )}
    </div>
  );
}