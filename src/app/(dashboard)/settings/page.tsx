"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  ExternalLink,
  FolderOpen,
  Loader2,
  RefreshCw,
  Settings as SettingsIcon,
  ShieldCheck,
  XCircle,
} from "lucide-react";

interface SettingsData {
  user: {
    name: string;
    email: string;
    image: string;
    role: string;
  };
  links: {
    spreadsheetUrl: string;
    driveUrl: string;
  };
  sheets: {
    name: string;
    ok: boolean;
    count: number;
    error?: string;
  }[];
}

export default function SettingsPage() {
  const [data, setData] = useState<SettingsData | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadSettings() {
    setLoading(true);
    try {
      const res = await fetch("/api/settings");
      const json = await res.json();
      if (res.ok) setData(json);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  if (loading && !data) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-slate-400 gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin" /> Đang kiểm tra cấu hình hệ thống...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <SettingsIcon className="w-6 h-6 text-[#0f4c81] dark:text-blue-400" />
            Settings & Kết nối
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Thông tin tài khoản, trạng thái đồng bộ Google Sheets và lối tắt dữ liệu gốc
          </p>
        </div>

        <button
          onClick={loadSettings}
          disabled={loading}
          className="h-9 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Kiểm tra lại kết nối
        </button>
      </div>

      {/* Thông tin tài khoản */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
        <h2 className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2 mb-4">
          <ShieldCheck className="w-4 h-4 text-teal-500" />
          Tài khoản đang đăng nhập
        </h2>
        <div className="flex items-center gap-4">
          {data?.user.image ? (
            <img
              src={data.user.image}
              alt={data.user.name}
              className="w-14 h-14 rounded-full border border-slate-200 dark:border-slate-700"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-[#0f4c81] text-white flex items-center justify-center font-bold text-lg">
              {data?.user.name?.slice(0, 2).toUpperCase() || "NS"}
            </div>
          )}
          <div>
            <p className="font-semibold text-slate-900 dark:text-white text-base">
              {data?.user.name}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {data?.user.email}
            </p>
            <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-[#0f4c81] dark:bg-blue-900/30 dark:text-blue-300">
              Quyền: {data?.user.role}
            </span>
          </div>
        </div>
      </div>

      {/* Trạng thái kết nối các sheet */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
        <h2 className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">
          <Database className="w-4 h-4 text-[#0f4c81] dark:text-blue-400" />
          Trạng thái dữ liệu Google Sheets
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data?.sheets.map((s) => (
            <div
              key={s.name}
              className={`p-3.5 rounded-xl border flex items-center justify-between ${
                s.ok
                  ? "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30"
                  : "border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-900/10"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {s.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-teal-500 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                )}
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    {s.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {s.ok ? `${s.count} bản ghi` : "Chưa kết nối"}
                  </p>
                </div>
              </div>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                  s.ok
                    ? "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300"
                    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                }`}
              >
                {s.ok ? "Hoạt động" : "Lỗi"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Lối tắt mở nhanh dữ liệu gốc */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data?.links.spreadsheetUrl && (
          <a
            href={data.links.spreadsheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm hover:border-[#0f4c81] transition-colors flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-900/30 dark:text-teal-300">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Mở file Google Sheets gốc
                </p>
                <p className="text-xs text-slate-500">PERSONAL_HUB_DB</p>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-400" />
          </a>
        )}

        {data?.links.driveUrl && (
          <a
            href={data.links.driveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm hover:border-[#0f4c81] transition-colors flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-50 text-[#0f4c81] dark:bg-blue-900/30 dark:text-blue-300">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Mở thư mục Google Drive
                </p>
                <p className="text-xs text-slate-500">Lưu trữ tệp đính kèm</p>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-400" />
          </a>
        )}
      </div>
    </div>
  );
}