"use client";

import { useEffect, useState } from "react";
import { Check, Flame, Loader2, Plus, Trash2 } from "lucide-react";

interface Habit {
  HabitID: string;
  Name: string;
  Frequency: string;
  Target: string;
  Status: string;
}

interface HabitLog {
  LogID: string;
  HabitID: string;
  LogDate: string;
  IsCompleted: string;
}

// Tạo mảng 7 ngày gần nhất (YYYY-MM-DD)
function getLast7Days(): { dateStr: string; label: string; isToday: boolean }[] {
  const days = [];
  const weekdayMap = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    days.push({
      dateStr: `${yyyy}-${mm}-${dd}`,
      label: `${weekdayMap[d.getDay()]} ${dd}/${mm}`,
      isToday: i === 0,
    });
  }
  return days;
}

export default function HabitsPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState("Hằng ngày");
  const [target, setTarget] = useState("1 lần/ngày");

  // Đưa việc tính ngày vào state + useEffect để tương thích Next.js 16
  const [last7Days, setLast7Days] = useState<
    { dateStr: string; label: string; isToday: boolean }[]
  >([]);
  const todayStr =
    last7Days.length > 0 ? last7Days[last7Days.length - 1].dateStr : "";

  async function fetchHabits() {
    setLoading(true);
    try {
      const res = await fetch("/api/habits");
      const data = await res.json();
      if (res.ok) {
        setHabits(data.habits || []);
        setLogs(data.logs || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setLast7Days(getLast7Days());
    fetchHabits();
  }, []);

  function isCompleted(habitId: string, dateStr: string) {
    return logs.some(
      (l) =>
        l.HabitID === habitId &&
        l.LogDate === dateStr &&
        l.IsCompleted === "TRUE"
    );
  }

  function calculateStreak(habitId: string) {
    if (last7Days.length === 0) return 0;
    let streak = 0;
    const now = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const dateStr = `${yyyy}-${mm}-${dd}`;
      if (isCompleted(habitId, dateStr)) {
        streak++;
      } else if (i === 0) {
        continue;
      } else {
        break;
      }
    }
    return streak;
  }

  async function handleAddHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Name: name, Frequency: frequency, Target: target }),
      });
      if (res.ok) {
        setName("");
        setTarget("1 lần/ngày");
        await fetchHabits();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(habitId: string, logDate: string) {
    const currentlyDone = isCompleted(habitId, logDate);
    setLogs((prev) => {
      const idx = prev.findIndex(
        (l) => l.HabitID === habitId && l.LogDate === logDate
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = {
          ...copy[idx],
          IsCompleted: currentlyDone ? "FALSE" : "TRUE",
        };
        return copy;
      }
      return [
        ...prev,
        {
          LogID: `temp-${Date.now()}`,
          HabitID: habitId,
          LogDate: logDate,
          IsCompleted: "TRUE",
        },
      ];
    });

    await fetch("/api/habits/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ habitId, logDate }),
    });
  }

  async function handleDelete(habitId: string) {
    if (!confirm("Anh có chắc muốn xóa thói quen này không?")) return;
    setHabits((prev) => prev.filter((h) => h.HabitID !== habitId));
    await fetch(`/api/habits/${habitId}`, { method: "DELETE" });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Theo dõi Thói quen
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Check-in mỗi ngày và giữ chuỗi streak (đồng bộ sheet HABITS & HABIT_LOGS)
        </p>
      </div>

      {/* Form thêm thói quen mới */}
      <form
        onSubmit={handleAddHabit}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col md:flex-row gap-3"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nhập tên thói quen (ví dụ: Đọc sách 30 phút, Chạy bộ...)"
          className="flex-1 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
          required
        />
        <select
          value={frequency}
          onChange={(e) => setFrequency(e.target.value)}
          className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        >
          <option value="Hằng ngày">Hằng ngày</option>
          <option value="Thứ 2 - Thứ 6">Thứ 2 - Thứ 6</option>
          <option value="Cuối tuần">Cuối tuần</option>
          <option value="3 lần/tuần">3 lần/tuần</option>
        </select>
        <input
          type="text"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          placeholder="Mục tiêu (vd: 30 phút)"
          className="h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm md:w-44"
        />
        <button
          type="submit"
          disabled={submitting}
          className="h-10 px-4 rounded-xl bg-[#0f4c81] hover:bg-[#0d3f6b] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          Thêm
        </button>
      </form>

      {/* Bảng check-in 7 ngày gần nhất */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Đang tải dữ liệu từ Google Sheets...
          </div>
        ) : habits.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            Chưa có thói quen nào. Anh tạo thói quen đầu tiên ở ô phía trên nhé!
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
                <th className="p-4 font-medium">Thói quen</th>
                <th className="p-4 font-medium text-center">Streak</th>
                {last7Days.map((d) => (
                  <th
                    key={d.dateStr}
                    className={`p-3 font-medium text-center ${
                      d.isToday ? "text-[#0f4c81] dark:text-teal-400 font-semibold" : ""
                    }`}
                  >
                    {d.isToday ? "Hôm nay" : d.label}
                  </th>
                ))}
                <th className="p-4 font-medium text-right">Xóa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {habits.map((habit) => {
                const streak = calculateStreak(habit.HabitID);
                return (
                  <tr
                    key={habit.HabitID}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="p-4">
                      <p className="font-medium text-sm text-slate-900 dark:text-white">
                        {habit.Name}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {habit.Frequency} • {habit.Target}
                      </p>
                    </td>
                    <td className="p-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          streak > 0
                            ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300"
                            : "bg-slate-100 text-slate-400 dark:bg-slate-800"
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5" /> {streak}
                      </span>
                    </td>
                    {last7Days.map((d) => {
                      const done = isCompleted(habit.HabitID, d.dateStr);
                      return (
                        <td key={d.dateStr} className="p-3 text-center">
                          <button
                            onClick={() => handleToggle(habit.HabitID, d.dateStr)}
                            className={`w-8 h-8 rounded-xl inline-flex items-center justify-center transition-all cursor-pointer ${
                              done
                                ? "bg-teal-500 text-white shadow-sm"
                                : d.dateStr === todayStr
                                ? "border-2 border-dashed border-[#0f4c81]/40 text-transparent hover:border-[#0f4c81]"
                                : "bg-slate-100 dark:bg-slate-800 text-transparent hover:bg-slate-200 dark:hover:bg-slate-700"
                            }`}
                            title={done ? "Đã hoàn thành" : "Chưa hoàn thành"}
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </td>
                      );
                    })}
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(habit.HabitID)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"
                        title="Xóa thói quen"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}