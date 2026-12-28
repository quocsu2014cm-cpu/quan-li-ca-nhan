"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  Plus,
  Trash2,
  Target,
  Calendar,
  Minus,
  CheckCircle2,
} from "lucide-react";

interface Goal {
  GoalID: string;
  Title: string;
  Description: string;
  Category: string;
  PeriodType: string;
  EndDate: string;
  Priority: "High" | "Medium" | "Low";
  TargetValue: string;
  CurrentValue: string;
  Unit: string;
  ProgressPercent: string;
  Status: string;
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "In Progress" | "Completed">("ALL");

  // Form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Công việc");
  const [periodType, setPeriodType] = useState("Tháng");
  const [targetValue, setTargetValue] = useState("100");
  const [unit, setUnit] = useState("%");
  const [endDate, setEndDate] = useState("");

  async function fetchGoals() {
    setLoading(true);
    try {
      const res = await fetch("/api/goals");
      const data = await res.json();
      if (res.ok) setGoals(data.goals || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchGoals();
  }, []);

  async function handleAddGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Title: title,
          Category: category,
          PeriodType: periodType,
          TargetValue: Number(targetValue) || 100,
          CurrentValue: 0,
          Unit: unit || "%",
          EndDate: endDate,
        }),
      });
      if (res.ok) {
        setTitle("");
        setTargetValue("100");
        setUnit("%");
        setEndDate("");
        await fetchGoals();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function adjustProgress(goal: Goal, delta: number) {
    const target = Number(goal.TargetValue) || 100;
    const current = Number(goal.CurrentValue) || 0;
    const nextCurrent = Math.max(0, current + delta);
    const nextPct = Math.min(100, Math.round((nextCurrent / target) * 100));
    const nextStatus = nextPct >= 100 ? "Completed" : "In Progress";

    setGoals((prev) =>
      prev.map((g) =>
        g.GoalID === goal.GoalID
          ? {
              ...g,
              CurrentValue: String(nextCurrent),
              ProgressPercent: String(nextPct),
              Status: nextStatus,
            }
          : g
      )
    );

    await fetch(`/api/goals/${goal.GoalID}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        CurrentValue: nextCurrent,
        TargetValue: target,
      }),
    });
  }

  async function handleDelete(goalId: string) {
    if (!confirm("Anh có chắc muốn xóa mục tiêu này không?")) return;
    setGoals((prev) => prev.filter((g) => g.GoalID !== goalId));
    await fetch(`/api/goals/${goalId}`, { method: "DELETE" });
  }

  const filteredGoals = goals.filter((g) =>
    filter === "ALL" ? true : g.Status === filter
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Quản lý Mục tiêu
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Theo dõi tiến độ mục tiêu trực tiếp từ Google Sheets (GOALS)
        </p>
      </div>

      {/* Form thêm mục tiêu mới */}
      <form
        onSubmit={handleAddGoal}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-3"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nhập tên mục tiêu..."
          className="md:col-span-4 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
          required
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="md:col-span-2 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        >
          <option value="Công việc">Công việc</option>
          <option value="Tài chính">Tài chính</option>
          <option value="Sức khỏe">Sức khỏe</option>
          <option value="Học tập">Học tập</option>
          <option value="Gia đình">Gia đình</option>
        </select>
        <select
          value={periodType}
          onChange={(e) => setPeriodType(e.target.value)}
          className="md:col-span-1 h-10 px-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
        >
          <option value="Tuần">Tuần</option>
          <option value="Tháng">Tháng</option>
          <option value="Quý">Quý</option>
          <option value="Năm">Năm</option>
        </select>
        <input
          type="number"
          min="1"
          value={targetValue}
          onChange={(e) => setTargetValue(e.target.value)}
          placeholder="Đích"
          className="md:col-span-1 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          title="Giá trị mục tiêu"
        />
        <input
          type="text"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          placeholder="Đơn vị"
          className="md:col-span-1 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          title="Ví dụ: %, km, cuốn, giờ..."
        />
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="md:col-span-2 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
        />
        <button
          type="submit"
          disabled={submitting}
          className="md:col-span-1 h-10 rounded-xl bg-[#0f4c81] hover:bg-[#0d3f6b] text-white text-sm font-medium flex items-center justify-center gap-1 transition-colors disabled:opacity-60 cursor-pointer"
        >
          {submitting ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
        </button>
      </form>

      {/* Bộ lọc trạng thái */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", "In Progress", "Completed"] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              filter === status
                ? "bg-[#0f4c81] text-white"
                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200"
            }`}
          >
            {status === "ALL"
              ? `Tất cả (${goals.length})`
              : status === "In Progress"
              ? "Đang thực hiện"
              : "Đã hoàn thành"}
          </button>
        ))}
      </div>

      {/* Danh sách mục tiêu */}
      {loading ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" /> Đang tải dữ liệu từ Google Sheets...
        </div>
      ) : filteredGoals.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 text-sm">
          Chưa có mục tiêu nào. Anh tạo mục tiêu đầu tiên ở ô phía trên nhé!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGoals.map((goal) => {
            const pct = Math.min(100, Number(goal.ProgressPercent) || 0);
            const isCompleted = pct >= 100 || goal.Status === "Completed";
            const step = Number(goal.TargetValue) >= 20 ? 10 : 1;

            return (
              <div
                key={goal.GoalID}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-xl ${
                        isCompleted
                          ? "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
                          : "bg-blue-50 text-[#0f4c81] dark:bg-blue-900/30 dark:text-blue-300"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <Target className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white text-sm">
                        {goal.Title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                          {goal.Category}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                          Kỳ: {goal.PeriodType}
                        </span>
                        {goal.EndDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" /> {goal.EndDate}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(goal.GoalID)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"
                    title="Xóa mục tiêu"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Thanh tiến độ */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      Tiến độ:{" "}
                      <strong className="text-slate-900 dark:text-white">
                        {goal.CurrentValue} / {goal.TargetValue} {goal.Unit}
                      </strong>
                    </span>
                    <span
                      className={`font-semibold ${
                        isCompleted ? "text-teal-600" : "text-[#0f4c81] dark:text-blue-400"
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCompleted ? "bg-teal-500" : "bg-[#0f4c81]"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Nút cập nhật nhanh tiến độ */}
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => adjustProgress(goal, -step)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs flex items-center gap-1 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" /> {step}
                  </button>
                  <button
                    onClick={() => adjustProgress(goal, step)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs flex items-center gap-1 hover:opacity-90 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> {step}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}