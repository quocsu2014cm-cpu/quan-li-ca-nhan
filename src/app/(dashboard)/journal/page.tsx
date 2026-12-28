"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Calendar,
  Loader2,
  Plus,
  Search,
  Star,
  Tag,
  Trash2,
} from "lucide-react";

interface JournalEntry {
  JournalID: string;
  Title: string;
  Content: string;
  EntryDate: string;
  Category: string;
  Mood: string;
  Tags: string;
  IsFavorite: string;
  CreatedAt: string;
}

const MOOD_OPTIONS = [
  { value: "Vui vẻ", label: "😊 Vui vẻ" },
  { value: "Biết ơn", label: "🙏 Biết ơn" },
  { value: "Bình thường", label: "😌 Bình thường" },
  { value: "Tập trung", label: "🔥 Tập trung" },
  { value: "Mệt mỏi", label: "😴 Mệt mỏi" },
];

export default function JournalPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Bộ lọc & tìm kiếm
  const [filterFav, setFilterFav] = useState(false);
  const [search, setSearch] = useState("");

  // Form state (để trống EntryDate ban đầu, điền trong useEffect để tránh lỗi new Date() trên Next.js 16)
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [entryDate, setEntryDate] = useState("");
  const [category, setCategory] = useState("Cá nhân");
  const [mood, setMood] = useState("Vui vẻ");
  const [tags, setTags] = useState("");

  async function fetchEntries() {
    setLoading(true);
    try {
      const res = await fetch("/api/journal");
      const data = await res.json();
      if (res.ok) setEntries(data.entries || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    setEntryDate(`${yyyy}-${mm}-${dd}`);
    fetchEntries();
  }, []);

  async function handleAddEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Title: title,
          Content: content,
          EntryDate: entryDate,
          Category: category,
          Mood: mood,
          Tags: tags,
        }),
      });
      if (res.ok) {
        setTitle("");
        setContent("");
        setTags("");
        await fetchEntries();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleFavorite(entry: JournalEntry) {
    const nextVal = entry.IsFavorite === "TRUE" ? "FALSE" : "TRUE";
    setEntries((prev) =>
      prev.map((j) =>
        j.JournalID === entry.JournalID ? { ...j, IsFavorite: nextVal } : j
      )
    );
    await fetch(`/api/journal/${entry.JournalID}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ IsFavorite: nextVal }),
    });
  }

  async function handleDelete(journalId: string) {
    if (!confirm("Anh có chắc muốn xóa bài nhật ký này không?")) return;
    setEntries((prev) => prev.filter((j) => j.JournalID !== journalId));
    await fetch(`/api/journal/${journalId}`, { method: "DELETE" });
  }

  const filteredEntries = entries.filter((j) => {
    if (filterFav && j.IsFavorite !== "TRUE") return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        j.Title.toLowerCase().includes(q) ||
        j.Content.toLowerCase().includes(q) ||
        (j.Tags || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Nhật ký Cá nhân
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Lưu lại suy nghĩ, trải nghiệm và bài học mỗi ngày (đồng bộ sheet JOURNAL)
        </p>
      </div>

      {/* Form viết nhật ký mới */}
      <form
        onSubmit={handleAddEntry}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề bài nhật ký hôm nay..."
            className="md:col-span-5 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
            required
          />
          <input
            type="date"
            value={entryDate}
            onChange={(e) => setEntryDate(e.target.value)}
            className="md:col-span-3 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="md:col-span-2 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="Cá nhân">Cá nhân</option>
            <option value="Công việc">Công việc</option>
            <option value="Gia đình">Gia đình</option>
            <option value="Bài học">Bài học</option>
          </select>
          <select
            value={mood}
            onChange={(e) => setMood(e.target.value)}
            className="md:col-span-2 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            {MOOD_OPTIONS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Hôm nay có điều gì đáng nhớ? Anh viết lại tại đây nhé..."
          rows={4}
          className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81] resize-y"
          required
        />

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1">
            <Tag className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Gắn thẻ (cách nhau bằng dấu phẩy, vd: ca đêm, ý tưởng, biết ơn)"
              className="w-full h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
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
            Lưu nhật ký
          </button>
        </div>
      </form>

      {/* Thanh tìm kiếm & lọc yêu thích */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tiêu đề, nội dung hoặc thẻ..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
          />
        </div>
        <button
          onClick={() => setFilterFav((v) => !v)}
          className={`h-10 px-4 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            filterFav
              ? "bg-amber-500 text-white"
              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200"
          }`}
        >
          <Star className={`w-4 h-4 ${filterFav ? "fill-white" : ""}`} />
          Yêu thích ({entries.filter((e) => e.IsFavorite === "TRUE").length})
        </button>
      </div>

      {/* Danh sách bài nhật ký */}
      {loading ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" /> Đang tải dữ liệu từ Google Sheets...
        </div>
      ) : filteredEntries.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 text-sm">
          Chưa có bài nhật ký nào khớp với bộ lọc. Anh viết bài đầu tiên ở phía trên nhé!
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEntries.map((entry) => {
            const isFav = entry.IsFavorite === "TRUE";
            const tagList = (entry.Tags || "")
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean);

            return (
              <div
                key={entry.JournalID}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-blue-50 text-[#0f4c81] dark:bg-blue-900/30 dark:text-blue-300 mt-0.5">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white text-base">
                        {entry.Title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {entry.EntryDate}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                          {entry.Category}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                          {MOOD_OPTIONS.find((m) => m.value === entry.Mood)?.label ||
                            entry.Mood}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleFavorite(entry)}
                      className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                        isFav
                          ? "text-amber-500 bg-amber-50 dark:bg-amber-900/20"
                          : "text-slate-400 hover:text-amber-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                      title={isFav ? "Bỏ yêu thích" : "Đánh dấu yêu thích"}
                    >
                      <Star className={`w-4 h-4 ${isFav ? "fill-amber-500" : ""}`} />
                    </button>
                    <button
                      onClick={() => handleDelete(entry.JournalID)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"
                      title="Xóa bài viết"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                  {entry.Content}
                </p>

                {tagList.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {tagList.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-full text-[11px] bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}