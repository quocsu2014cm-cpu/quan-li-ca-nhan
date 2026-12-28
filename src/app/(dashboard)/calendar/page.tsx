"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Target,
} from "lucide-react";

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  type: "task" | "goal" | "journal";
  status?: string;
  category?: string;
}

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

const TYPE_STYLE = {
  task: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200",
  goal: "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-200",
  journal: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200",
};

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Khởi tạo ngày hiện tại trong useEffect để tránh lỗi new Date() trên Next.js 16
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonth, setCurrentMonth] = useState<number>(11); // 0-11
  const [todayStr, setTodayStr] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>("");

  useEffect(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = String(now.getDate()).padStart(2, "0");
    const today = `${y}-${String(m + 1).padStart(2, "0")}-${d}`;
    setCurrentYear(y);
    setCurrentMonth(m);
    setTodayStr(today);
    setSelectedDate(today);

    async function load() {
      try {
        const res = await fetch("/api/calendar");
        const data = await res.json();
        if (res.ok) setEvents(data.events || []);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Nhóm sự kiện theo ngày (YYYY-MM-DD)
  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    events.forEach((ev) => {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    });
    return map;
  }, [events]);

  // Tính các ô trong lưới lịch tháng (bắt đầu từ Thứ 2)
  const calendarCells = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7; // T2 = 0, CN = 6
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const cells: { day: number | null; dateStr: string }[] = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ day: null, dateStr: "" });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(currentMonth + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      cells.push({ day: d, dateStr: `${currentYear}-${mm}-${dd}` });
    }
    return cells;
  }, [currentYear, currentMonth]);

  function prevMonth() {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  }

  const selectedEvents = selectedDate ? eventsByDate[selectedDate] || [] : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            My Calendar
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Tổng hợp hạn Công việc, Mục tiêu và Nhật ký theo lịch tháng
          </p>
        </div>

        {/* Chú thích màu */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Công việc
          </span>
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-500" /> Mục tiêu
          </span>
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Nhật ký
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Lưới lịch tháng */}
        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-[#0f4c81] dark:text-blue-400" />
              Tháng {currentMonth + 1} / {currentYear}
            </h2>
            <div className="flex items-center gap-1">
              <button
                onClick={prevMonth}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                title="Tháng trước"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextMonth}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                title="Tháng sau"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" /> Đang tải lịch từ Google Sheets...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-7 gap-1 mb-2">
                {WEEKDAYS.map((w) => (
                  <div
                    key={w}
                    className="text-center text-xs font-medium text-slate-400 py-1"
                  >
                    {w}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {calendarCells.map((cell, idx) => {
                  if (!cell.day) {
                    return <div key={idx} className="h-20 rounded-xl bg-slate-50/40 dark:bg-slate-800/20" />;
                  }
                  const dayEvents = eventsByDate[cell.dateStr] || [];
                  const isToday = cell.dateStr === todayStr;
                  const isSelected = cell.dateStr === selectedDate;

                  return (
                    <button
                      key={cell.dateStr}
                      onClick={() => setSelectedDate(cell.dateStr)}
                      className={`h-20 p-1.5 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                        isSelected
                          ? "border-[#0f4c81] bg-blue-50/50 dark:bg-blue-900/20"
                          : "border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <span
                        className={`text-xs font-semibold w-6 h-6 rounded-full inline-flex items-center justify-center ${
                          isToday
                            ? "bg-[#0f4c81] text-white"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {cell.day}
                      </span>

                      <div className="space-y-0.5 overflow-hidden">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            className={`text-[10px] px-1 py-0.5 rounded truncate ${
                              TYPE_STYLE[ev.type]
                            }`}
                          >
                            {ev.title}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-[9px] text-slate-400 px-1">
                            +{dayEvents.length - 2} mục khác
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Chi tiết ngày đang chọn */}
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
            Sự kiện ngày {selectedDate || "..."}
          </h3>

          {selectedEvents.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              Không có công việc, mục tiêu hay nhật ký nào trong ngày này.
            </p>
          ) : (
            <div className="space-y-3">
              {selectedEvents.map((ev) => {
                const href =
                  ev.type === "task"
                    ? "/tasks"
                    : ev.type === "goal"
                    ? "/goals"
                    : "/journal";
                return (
                  <Link
                    key={ev.id}
                    href={href}
                    className="block p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-[#0f4c81] transition-colors space-y-1"
                  >
                    <div className="flex items-center gap-2 text-xs font-medium">
                      {ev.type === "task" && (
                        <CheckCircle2 className="w-4 h-4 text-blue-500" />
                      )}
                      {ev.type === "goal" && (
                        <Target className="w-4 h-4 text-teal-500" />
                      )}
                      {ev.type === "journal" && (
                        <BookOpen className="w-4 h-4 text-indigo-500" />
                      )}
                      <span className="text-slate-900 dark:text-white truncate">
                        {ev.title}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 pl-6">
                      {ev.type === "task"
                        ? "Công việc"
                        : ev.type === "goal"
                        ? "Mục tiêu"
                        : "Nhật ký"}
                      {ev.category ? ` • ${ev.category}` : ""}
                      {ev.status ? ` • ${ev.status}` : ""}
                    </p>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}