"use client";

import { useEffect, useState } from "react";
import {
  BookMarked,
  ExternalLink,
  Link as LinkIcon,
  Loader2,
  Pin,
  Plus,
  Search,
  Tag,
  Trash2,
} from "lucide-react";

interface KnowledgeItem {
  KnowledgeID: string;
  Title: string;
  Category: string;
  Content: string;
  Url: string;
  Tags: string;
  IsPinned: string;
  CreatedAt: string;
}

const CATEGORIES = ["Tất cả", "Công việc", "Kỹ thuật", "AI & Code", "Quản lý", "Đời sống"];

export default function KnowledgePage() {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Bộ lọc & tìm kiếm
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");
  const [search, setSearch] = useState("");

  // Form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Công việc");
  const [content, setContent] = useState("");
  const [url, setUrl] = useState("");
  const [tags, setTags] = useState("");

  async function fetchItems() {
    setLoading(true);
    try {
      const res = await fetch("/api/knowledge");
      const data = await res.json();
      if (res.ok) setItems(data.items || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchItems();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Title: title,
          Category: category,
          Content: content,
          Url: url,
          Tags: tags,
        }),
      });
      if (res.ok) {
        setTitle("");
        setContent("");
        setUrl("");
        setTags("");
        await fetchItems();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function togglePin(item: KnowledgeItem) {
    const nextVal = item.IsPinned === "TRUE" ? "FALSE" : "TRUE";
    setItems((prev) =>
      prev
        .map((k) =>
          k.KnowledgeID === item.KnowledgeID ? { ...k, IsPinned: nextVal } : k
        )
        .sort((a, b) => {
          if (a.IsPinned === "TRUE" && b.IsPinned !== "TRUE") return -1;
          if (a.IsPinned !== "TRUE" && b.IsPinned === "TRUE") return 1;
          return (b.CreatedAt || "").localeCompare(a.CreatedAt || "");
        })
    );
    await fetch(`/api/knowledge/${item.KnowledgeID}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ IsPinned: nextVal }),
    });
  }

  async function handleDelete(id: string) {
    if (!confirm("Anh có chắc muốn xóa ghi chú kiến thức này không?")) return;
    setItems((prev) => prev.filter((k) => k.KnowledgeID !== id));
    await fetch(`/api/knowledge/${id}`, { method: "DELETE" });
  }

  const filteredItems = items.filter((item) => {
    if (selectedCategory !== "Tất cả" && item.Category !== selectedCategory) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.Title.toLowerCase().includes(q) ||
        (item.Content || "").toLowerCase().includes(q) ||
        (item.Tags || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Knowledge Hub
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Kho lưu trữ kiến thức, ghi chú, tài liệu tham khảo (đồng bộ sheet KNOWLEDGE)
        </p>
      </div>

      {/* Form thêm kiến thức mới */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tiêu đề kiến thức / tài liệu..."
            className="md:col-span-6 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
            required
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="md:col-span-3 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            {CATEGORIES.filter((c) => c !== "Tất cả").map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <div className="md:col-span-3 relative">
            <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Link tài liệu (nếu có)"
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm"
            />
          </div>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Ghi chú tóm tắt, kinh nghiệm hoặc nội dung chính..."
          rows={3}
          className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81] resize-y"
        />

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1">
            <Tag className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="Thẻ (cách nhau bằng dấu phẩy, vd: tpm, nextjs, tài liệu)"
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
            Lưu kiến thức
          </button>
        </div>
      </form>

      {/* Thanh tìm kiếm & lọc danh mục */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tiêu đề, nội dung hoặc thẻ..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#0f4c81] text-white"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Danh sách ghi chú kiến thức */}
      {loading ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" /> Đang tải kho kiến thức...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 text-sm">
          Chưa có ghi chú kiến thức nào. Anh lưu mục đầu tiên ở phía trên nhé!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const isPinned = item.IsPinned === "TRUE";
            const tagList = (item.Tags || "")
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean);

            return (
              <div
                key={item.KnowledgeID}
                className={`rounded-2xl bg-white dark:bg-slate-900 border p-5 shadow-sm flex flex-col justify-between gap-3 ${
                  isPinned
                    ? "border-amber-300 dark:border-amber-700/70"
                    : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <BookMarked className="w-4 h-4 text-[#0f4c81] dark:text-blue-400 shrink-0 mt-1" />
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm text-slate-900 dark:text-white leading-snug">
                          {item.Title}
                        </h3>
                        <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {item.Category}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => togglePin(item)}
                        className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                          isPinned
                            ? "text-amber-500 bg-amber-50 dark:bg-amber-900/20"
                            : "text-slate-400 hover:text-amber-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                        }`}
                        title={isPinned ? "Bỏ ghim" : "Ghim lên đầu"}
                      >
                        <Pin className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.KnowledgeID)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer"
                        title="Xóa ghi chú"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {item.Content && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line line-clamp-4">
                      {item.Content}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap gap-1.5">
                    {tagList.map((t, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-full text-[11px] bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                  {item.Url && (
                    <a
                      href={item.Url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-[#0f4c81] dark:text-blue-400 flex items-center gap-1 hover:underline"
                    >
                      Mở tài liệu <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}