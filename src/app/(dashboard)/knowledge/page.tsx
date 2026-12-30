"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  Plus,
  Trash2,
  BookMarked,
  Pin,
  ExternalLink,
  Search,
  Tag,
  Link2,
  X,
} from "lucide-react";

interface KnowledgeItem {
  KnowledgeID: string;
  Title: string;
  Category: string;
  Content: string;
  Tags: string;
  Url: string;
  IsPinned: string;
  CreatedAt?: string;
}

const CATEGORIES = ["Tất cả", "Công việc", "Kỹ thuật", "AI & Code", "Quản lý", "Đời sống"];

export default function KnowledgePage() {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Bộ lọc & tìm kiếm
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tất cả");

  // State đóng/mở bảng nhập liệu (Modal)
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Công việc");
  const [url, setUrl] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");

  async function fetchKnowledge() {
    setLoading(true);
    try {
      const res = await fetch("/api/knowledge");
      const data = await res.json();
      if (res.ok) setItems(data.items || data.knowledge || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchKnowledge();
  }, []);

  async function handleAddItem(e: React.FormEvent) {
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
          Tags: tags,
          Url: url,
          IsPinned: "FALSE",
        }),
      });
      if (res.ok) {
        setTitle("");
        setUrl("");
        setContent("");
        setTags("");
        setIsModalOpen(false); // Thêm thành công tự đóng bảng
        await fetchKnowledge();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function togglePin(item: KnowledgeItem) {
    const nextPinned = item.IsPinned === "TRUE" ? "FALSE" : "TRUE";
    setItems((prev) =>
      prev.map((i) =>
        i.KnowledgeID === item.KnowledgeID ? { ...i, IsPinned: nextPinned } : i
      )
    );
    await fetch(`/api/knowledge/${item.KnowledgeID}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ IsPinned: nextPinned }),
    });
  }

  async function handleDelete(knowledgeId: string) {
    if (!confirm("Anh có chắc muốn xóa ghi chú kiến thức này không?")) return;
    setItems((prev) => prev.filter((i) => i.KnowledgeID !== knowledgeId));
    await fetch(`/api/knowledge/${knowledgeId}`, { method: "DELETE" });
  }

  const filteredItems = items
    .filter((item) => {
      const matchCat =
        selectedCategory === "Tất cả" || item.Category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        (item.Title || "").toLowerCase().includes(q) ||
        (item.Content || "").toLowerCase().includes(q) ||
        (item.Tags || "").toLowerCase().includes(q);
      return matchCat && matchQuery;
    })
    .sort((a, b) => {
      if (a.IsPinned === "TRUE" && b.IsPinned !== "TRUE") return -1;
      if (a.IsPinned !== "TRUE" && b.IsPinned === "TRUE") return 1;
      return 0;
    });

  return (
    <div className="space-y-6">
      {/* Tiêu đề + Nút mở bảng thêm kiến thức */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Knowledge Hub
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Kho lưu trữ kiến thức, ghi chú, tài liệu tham khảo (đồng bộ sheet KNOWLEDGE)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="h-10 px-4 rounded-xl bg-[#0f4c81] hover:bg-[#0d3f6b] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Thêm kiến thức
        </button>
      </div>

      {/* Thanh tìm kiếm & Bộ lọc nhóm */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tiêu đề, nội dung hoặc thẻ..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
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
          Chưa có ghi chú kiến thức nào. Anh bấm nút <strong>+ Thêm kiến thức</strong> ở góc trên để lưu mục đầu tiên nhé!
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

      {/* Modal bảng nhập kiến thức mới */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
          onClick={() => !submitting && setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Thêm kiến thức mới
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

            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Tiêu đề kiến thức / tài liệu
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Tiêu đề kiến thức / tài liệu..."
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
                    <option value="Kỹ thuật">Kỹ thuật</option>
                    <option value="AI & Code">AI & Code</option>
                    <option value="Quản lý">Quản lý</option>
                    <option value="Đời sống">Đời sống</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Link tài liệu (nếu có)
                  </label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Ghi chú tóm tắt, kinh nghiệm hoặc nội dung chính
                </label>
                <textarea
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Ghi chú tóm tắt, kinh nghiệm hoặc nội dung chính..."
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81] resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Thẻ (Tags)
                </label>
                <div className="relative">
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="Thẻ (cách nhau bằng dấu phẩy, vd: tpm, nextjs, tài liệu)"
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
                  />
                </div>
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
                  Lưu kiến thức
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}