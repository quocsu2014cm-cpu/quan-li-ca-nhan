import { signIn } from "@/lib/auth";
import { Sparkles } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg p-8 text-center">
        <div className="mx-auto flex items-center justify-center w-14 h-14 rounded-2xl bg-[#0f4c81] text-white shadow-sm mb-5">
          <Sparkles className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
          PERSONAL HUB
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-8">
          Manage Your Work. Track Your Goals. Celebrate Your Growth.
        </p>

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/dashboard" });
          }}
        >
          <button
            type="submit"
            className="w-full h-11 rounded-xl bg-[#0f4c81] hover:bg-[#0d3f6b] text-white font-medium text-sm shadow-sm transition-colors cursor-pointer"
          >
            Đăng nhập bằng Google
          </button>
        </form>

        <p className="text-xs text-slate-400 dark:text-slate-500 mt-6">
          Hệ thống chỉ cho phép tài khoản đã được Admin cấp quyền.
        </p>
      </div>
    </div>
  );
}