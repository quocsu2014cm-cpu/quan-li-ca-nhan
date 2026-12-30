"use client";

import { useEffect, useState } from "react";
import { Lock, Loader2, ShieldCheck } from "lucide-react";

export default function AppLockGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const isUnlocked = sessionStorage.getItem("ph_unlocked") === "1";
    setUnlocked(isUnlocked);
    setChecking(false);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/verify-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        sessionStorage.setItem("ph_unlocked", "1");
        setUnlocked(true);
      } else {
        const data = await res.json();
        setError(data.error || "Mật khẩu không đúng");
      }
    } catch {
      setError("Không thể kết nối máy chủ");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {children}
      {!unlocked && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-50/95 backdrop-blur-sm dark:bg-slate-950/95 p-4">
          {checking ? (
            <Loader2 className="w-6 h-6 animate-spin text-[#0f4c81]" />
          ) : (
            <form
              onSubmit={handleSubmit}
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-lg space-y-4"
            >
              <div className="flex flex-col items-center text-center gap-2">
                <div className="w-12 h-12 rounded-2xl bg-[#0f4c81] text-white flex items-center justify-center">
                  <Lock className="w-6 h-6" />
                </div>
                <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                  PERSONAL HUB
                </h1>
                <p className="text-xs text-slate-500">
                  Nhập mật khẩu truy cập để tiếp tục
                </p>
              </div>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu..."
                className="w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]"
                autoFocus
                required
              />

              {error && (
                <p className="text-xs text-red-500 text-center">{error}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-xl bg-[#0f4c81] hover:bg-[#0d3f6b] text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                Mở khóa
              </button>
            </form>
          )}
        </div>
      )}
    </>
  );
}