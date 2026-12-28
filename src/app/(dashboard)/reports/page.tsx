"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Flame,
  Loader2,
  Target,
} from "lucide-react";

interface ReportData {
  overview: {
    tasksTotal: number;
    tasksDone: number;
    tasksInProgress: number;
    tasksTodo: number;
    taskCompletionRate: number;
    goalsTotal: number;
    goalsCompleted: number;
    avgGoalProgress: number;
    habitsTotal: number;
    journalsTotal: number;
    knowledgeTotal: number;
  };
  tasksByCategory: {
    name: string;
    total: number;
    done: number;
    rate: number;
  }[];
  last7Days: {
    dateStr: string;
    label: string;
    count: number;
  }[];
  moodStats: {
    mood: string;
    count: number;
    percent: number;
  }[];
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/reports");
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
      <div className="min-h-[50vh] flex items-center justify-center text-slate-400 gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin" /> Đang tổng hợp báo cáo từ Google Sheets...
      </div>
    );
  }

  const ov = data?.overview;
  const maxHabitCount = Math.max(
    1,
    ...(data?.last7Days.map((d) => d.count) || [1]),
    ov?.habitsTotal || 1
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-[#0f4c81] dark:text-blue-400" />
          Báo cáo & Thống kê
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Tổng quan hiệu suất hoạt động của anh dựa trên dữ liệu thực tế
        </p>
      </div>

      {/* 4 Chỉ số KPI tổng hợp */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Tỷ lệ hoàn thành việc</span>
            <CheckCircle2 className="w-4 h-4 text-[#0f4c81] dark:text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {ov?.taskCompletionRate || 0}%
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {ov?.tasksDone || 0}/{ov?.tasksTotal || 0} công việc
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Tiến độ mục tiêu TB</span>
            <Target className="w-4 h-4 text-teal-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {ov?.avgGoalProgress || 0}%
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Đã đạt {ov?.goalsCompleted || 0}/{ov?.goalsTotal || 0} mục tiêu
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Bài nhật ký</span>
            <BookOpen className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {ov?.journalsTotal || 0}
          </p>
          <p className="text-xs text-slate-500 mt-1">Đã lưu trữ</p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Kho kiến thức</span>
            <BookMarked className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {ov?.knowledgeTotal || 0}
          </p>
          <p className="text-xs text-slate-500 mt-1">Ghi chú & tài liệu</p>
        </div>
      </div>

      {/* 2 Biểu đồ chính */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Biểu đồ cột: Check-in thói quen 7 ngày qua */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" />
              Lượt check-in thói quen (7 ngày qua)
            </h2>
            <span className="text-xs text-slate-400">
              Tổng thói quen: {ov?.habitsTotal || 0}
            </span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 pt-4">
            {data?.last7Days.map((day) => {
              const heightPct = Math.round((day.count / maxHabitCount) * 100);
              return (
                <div
                  key={day.dateStr}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {day.count}
                  </span>
                  <div className="w-full max-w-[36px] bg-slate-100 dark:bg-slate-800 rounded-t-lg h-full flex items-end overflow-hidden">
                    <div
                      className="w-full bg-teal-500 rounded-t-lg transition-all duration-300"
                      style={{ height: `${Math.max(day.count > 0 ? 12 : 0, heightPct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-slate-400">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Phân bổ công việc theo danh mục */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
            Hiệu suất công việc theo danh mục
          </h2>

          {!data?.tasksByCategory.length ? (
            <p className="text-sm text-slate-400 py-8 text-center">
              Chưa có dữ liệu công việc để phân tích.
            </p>
          ) : (
            <div className="space-y-4">
              {data.tasksByCategory.map((cat) => (
                <div key={cat.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {cat.name}
                    </span>
                    <span className="text-slate-500">
                      {cat.done}/{cat.total} xong ({cat.rate}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#0f4c81] rounded-full transition-all duration-300"
                      style={{ width: `${cat.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Thống kê tâm trạng Nhật ký */}
      {data?.moodStats && data.moodStats.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <h2 className="font-semibold text-sm text-slate-900 dark:text-white">
            Phân bổ cảm xúc trong Nhật ký
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.moodStats.map((m) => (
              <div
                key={m.mood}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {m.mood}
                  </span>
                  <span className="text-slate-500">
                    {m.count} bài ({m.percent}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${m.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}