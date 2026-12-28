"use client";

import { useEffect, useState } from "react";
import {
  Award,
  CheckCircle2,
  Flame,
  Loader2,
  Lock,
  Target,
  Trophy,
} from "lucide-react";

interface Badge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progress: string;
  color: string;
}

interface Milestone {
  id: string;
  title: string;
  type: "goal" | "task";
  category: string;
  date: string;
  detail: string;
}

interface AchievementsData {
  summary: {
    doneTasksCount: number;
    completedGoalsCount: number;
    activeHabitsCount: number;
    totalCheckIns: number;
    journalsCount: number;
    unlockedBadgesCount: number;
    totalBadgesCount: number;
  };
  badges: Badge[];
  milestones: Milestone[];
}

export default function AchievementsPage() {
  const [data, setData] = useState<AchievementsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/achievements");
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
        <Loader2 className="w-5 h-5 animate-spin" /> Đang tổng hợp thành tựu của anh...
      </div>
    );
  }

  const summary = data?.summary;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Achievements & Cột mốc
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Ghi nhận những thành quả anh đã đạt được từ Công việc, Mục tiêu, Thói quen và Nhật ký
        </p>
      </div>

      {/* Thẻ tổng quan thành tích */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Huy hiệu đã mở</span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {summary?.unlockedBadgesCount || 0}/{summary?.totalBadgesCount || 6}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Mục tiêu hoàn thành</span>
            <Target className="w-4 h-4 text-teal-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {summary?.completedGoalsCount || 0}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Công việc đã xong</span>
            <CheckCircle2 className="w-4 h-4 text-[#0f4c81] dark:text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {summary?.doneTasksCount || 0}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs">
            <span>Lượt check-in thói quen</span>
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-2">
            {summary?.totalCheckIns || 0}
          </p>
        </div>
      </div>

      {/* Bộ sưu tập Huy hiệu */}
      <div className="space-y-3">
        <h2 className="font-semibold text-base text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" /> Huy hiệu Thành tích
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.badges.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-2xl border p-4 flex items-start gap-3 transition-all ${
                badge.unlocked
                  ? "bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-700/60 shadow-sm"
                  : "bg-slate-50/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-70"
              }`}
            >
              <div
                className={`p-2.5 rounded-xl shrink-0 ${
                  badge.unlocked
                    ? "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300"
                    : "bg-slate-200 text-slate-500 dark:bg-slate-800"
                }`}
              >
                {badge.unlocked ? (
                  <Trophy className="w-5 h-5" />
                ) : (
                  <Lock className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                    {badge.title}
                  </h3>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0 ${
                      badge.unlocked
                        ? "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
                        : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {badge.unlocked ? "Đã đạt" : badge.progress}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {badge.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dòng thời gian cột mốc đã hoàn thành */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
        <h2 className="font-semibold text-base text-slate-900 dark:text-white">
          Cột mốc đã hoàn thành gần đây
        </h2>

        {!data?.milestones.length ? (
          <p className="text-sm text-slate-400 py-6 text-center">
            Chưa có cột mốc nào được ghi nhận. Anh hoàn thành công việc hoặc mục tiêu để hiển thị tại đây nhé!
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.milestones.map((m) => (
              <div
                key={m.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`p-2 rounded-xl shrink-0 ${
                      m.type === "goal"
                        ? "bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300"
                        : "bg-blue-50 text-[#0f4c81] dark:bg-blue-900/30 dark:text-blue-300"
                    }`}
                  >
                    {m.type === "goal" ? (
                      <Target className="w-4 h-4" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {m.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {m.category} • {m.detail}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-slate-400 shrink-0">
                  {m.date || "—"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}