import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { readSheetRows } from "@/services/google-sheets.service";

export async function GET() {
  try {
    const session = await auth();
    const accessToken = (session as any)?.accessToken;
    if (!session || !accessToken) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const [tasksRows, goalsRows, habitsRows, habitLogsRows, journalRows] =
      await Promise.all([
        readSheetRows(accessToken, "TASKS"),
        readSheetRows(accessToken, "GOALS"),
        readSheetRows(accessToken, "HABITS"),
        readSheetRows(accessToken, "HABIT_LOGS"),
        readSheetRows(accessToken, "JOURNAL"),
      ]);

    const today = new Date().toISOString().slice(0, 10);

    // 1. Thống kê Công việc
    const tasks = tasksRows.filter((t) => t.IsDeleted !== "TRUE");
    const tasksDone = tasks.filter((t) => t.Status === "Done").length;
    const tasksPending = tasks.length - tasksDone;
    const recentTasks = tasks
      .filter((t) => t.Status !== "Done")
      .sort((a, b) => (b.CreatedAt || "").localeCompare(a.CreatedAt || ""))
      .slice(0, 5);

    // 2. Thống kê Mục tiêu
    const goals = goalsRows.filter((g) => g.IsDeleted !== "TRUE");
    const goalsCompleted = goals.filter(
      (g) => g.Status === "Completed" || Number(g.ProgressPercent) >= 100
    ).length;
    const avgGoalProgress =
      goals.length > 0
        ? Math.round(
            goals.reduce((sum, g) => sum + (Number(g.ProgressPercent) || 0), 0) /
              goals.length
          )
        : 0;
    const topGoals = goals.slice(0, 4);

    // 3. Thống kê Thói quen
    const habits = habitsRows.filter((h) => h.IsDeleted !== "TRUE");
    const completedTodayIds = new Set(
      habitLogsRows
        .filter((l) => l.LogDate === today && l.IsCompleted === "TRUE")
        .map((l) => l.HabitID)
    );
    const habitsDoneToday = habits.filter((h) =>
      completedTodayIds.has(h.HabitID)
    ).length;

    // 4. Thống kê Nhật ký
    const journals = journalRows
      .filter((j) => j.IsDeleted !== "TRUE")
      .sort((a, b) =>
        (b.EntryDate || b.CreatedAt || "").localeCompare(a.EntryDate || a.CreatedAt || "")
      );
    const latestJournal = journals[0] || null;

    return NextResponse.json({
      stats: {
        tasksTotal: tasks.length,
        tasksDone,
        tasksPending,
        goalsTotal: goals.length,
        goalsCompleted,
        avgGoalProgress,
        habitsTotal: habits.length,
        habitsDoneToday,
        journalsTotal: journals.length,
      },
      recentTasks,
      topGoals,
      latestJournal,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tải dữ liệu tổng quan" },
      { status: 500 }
    );
  }
}