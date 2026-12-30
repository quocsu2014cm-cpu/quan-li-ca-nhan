"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Loader2, Plus, Trash2, Calendar, X } from "lucide-react";

interface Task {
  TaskID: string;
  Title: string;
  Description: string;
  Category: string;
  DueDate: string;
  Priority: "High" | "Medium" | "Low";
  Status: "Todo" | "In Progress" | "Done";
  CreatedAt: string;
}

const PRIORITY_STYLE: Record<string, string> = {
  High: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  Medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  Low: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

const PRIORITY_LABEL: Record<string, string> = {
  High: "Cao",
  Medium: "Trung bình",
  Low: "Thấp",
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState<"ALL" | "Todo" | "In Progress" | "Done">("ALL");

  // State đóng/mở bảng nhập liệu (Modal)
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Công việc");
  const [priority, setPriority] = useState<"High" | "Medium" | "Low">("Medium");
  const [dueDate, setDueDate] = useState("");

  async function fetchTasks() {
    setLoading(true);
    try {
      const res = await fetch("/api/tasks");
      const data = await res.json();
      if (res.ok) setTasks(data.tasks || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Title: title,
          Category: category,
          Priority: priority,
          DueDate: dueDate,
          Status: "Todo",
        }),
      });
      if (res.ok) {
        setTitle("");
        setDueDate("");
        setIsModalOpen(false); // Thêm thành công tự đóng bảng
        await fetchTasks();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleStatus(task: Task) {
    const newStatus = task.Status === "Done" ? "Todo" : "Done";
    setTasks((prev) =>
      prev.map((t) => (t.TaskID === task.TaskID ? { ...t, Status: newStatus } : t))
    );
    await fetch(`/api/tasks/${task.TaskID}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ Status: newStatus }),
    });
  }

  async function handleDelete(taskId: string) {
    if (!confirm("Anh có chắc muốn xóa công việc này không?")) return;
    setTasks((prev) => prev.filter((t) => t.TaskID !== taskId));
    await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
  }

  const filteredTasks = tasks.filter((t) =>
    filter === "ALL" ? true : t.Status === filter
  );

  return (
    <div className="space-y-6">
      {/* Tiêu đề + Nút mở bảng thêm công việc */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Quản lý Công việc
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Dữ liệu được đồng bộ trực tiếp với Google Sheets (TASKS)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="h-10 px-4 rounded-xl bg-[#0f4c81] hover:bg-[#0d3f6b] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Thêm công việc
        </button>
      </div>

      {/* Bộ lọc trạng thái */}
      <div className="flex flex-wrap gap-2">
        {(["ALL", "Todo", "In Progress", "Done"] as const).map((status) => (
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
              ? `Tất cả (${tasks.length})`
              : status === "Todo"
              ? "Chưa làm"
              : status === "In Progress"
              ? "Đang làm"
              : "Hoàn thành"}
          </button>
        ))}
      </div>

      {/* Danh sách công việc */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Đang tải dữ liệu từ Google Sheets...
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            Chưa có công việc nào. Anh bấm nút <strong>+ Thêm công việc</strong> ở góc trên để thêm nhé!
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isDone = task.Status === "Done";
            return (
              <div
                key={task.TaskID}
                className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    onClick={() => toggleStatus(task)}
                    className="mt-0.5 text-[#0f4c81] dark:text-teal-400 cursor-pointer"
                    title={isDone ? "Đánh dấu chưa hoàn thành" : "Đánh dấu hoàn thành"}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-5 h-5 text-teal-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        isDone
                          ? "line-through text-slate-400"
                          : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {task.Title}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                        {task.Category}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md font-medium ${
                          PRIORITY_STYLE[task.Priority] || PRIORITY_STYLE.Medium
                        }`}
                      >
                        {PRIORITY_LABEL[task.Priority] || task.Priority}
                      </span>
                      {task.DueDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {task.DueDate}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(task.TaskID)}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer"
                  title="Xóa công việc"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Modal bảng nhập công việc mới */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
          onClick={() => !submitting && setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Thêm công việc mới
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={submitting}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                title="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTask} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Tên công việc
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nhập công việc cần làm..."
                  autoFocus
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Nhóm
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
                  >
                    <option value="Công việc">Công việc</option>
                    <option value="Cá nhân">Cá nhân</option>
                    <option value="Gia đình">Gia đình</option>
                    <option value="Học tập">Học tập</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Mức ưu tiên
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
                  >
                    <option value="High">Ưu tiên: Cao</option>
                    <option value="Medium">Ưu tiên: Trung bình</option>
                    <option value="Low">Ưu tiên: Thấp</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Hạn hoàn thành
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={submitting}
                  className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-5 rounded-xl bg-[#0f4c81] hover:bg-[#0d3f6b] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Lưu công việc
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}