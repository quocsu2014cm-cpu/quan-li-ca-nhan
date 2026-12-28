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

    const [tasksRows, goalsRows, habitsRows, habitLogsRows, journalRows, knowledgeRows] =
      await Promise.all([
        readSheetRows(accessToken, "TASKS"),
        readSheetRows(accessToken, "GOALS"),
        readSheetRows(accessToken, "HABITS"),
        readSheetRows(accessToken, "HABIT_LOGS"),
        readSheetRows(accessToken, "JOURNAL"),
        readSheetRows(accessToken, "KNOWLEDGE").catch(() => []),
      ]);

    const tasks = tasksRows.filter((t) => t.IsDeleted !== "TRUE");
    const goals = goalsRows.filter((g) => g.IsDeleted !== "TRUE");
    const habits = habitsRows.filter((h) => h.IsDeleted !== "TRUE");
    const journals = journalRows.filter((j) => j.IsDeleted !== "TRUE");
    const knowledge = knowledgeRows.filter((k) => k.IsDeleted !== "TRUE");

    // 1. Thống kê Công việc
    const tasksDone = tasks.filter((t) => t.Status === "Done").length;
    const tasksInProgress = tasks.filter((t) => t.Status === "In Progress").length;
    const tasksTodo = tasks.length - tasksDone - tasksInProgress;
    const taskCompletionRate =
      tasks.length > 0 ? Math.round((tasksDone / tasks.length) * 100) : 0;

    // Phân bổ công việc theo danh mục
    const categoryMap: Record<string, { total: number; done: number }> = {};
    tasks.forEach((t) => {
      const cat = t.Category || "Khác";
      if (!categoryMap[cat]) categoryMap[cat] = { total: 0, done: 0 };
      categoryMap[cat].total += 1;
      if (t.Status === "Done") categoryMap[cat].done += 1;
    });
    const tasksByCategory = Object.entries(categoryMap)
      .map(([name, val]) => ({
        name,
        total: val.total,
        done: val.done,
        rate: val.total > 0 ? Math.round((val.done / val.total) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total);

    // 2. Thống kê Mục tiêu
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

    // 3. Biểu đồ check-in thói quen 7 ngày gần nhất
    const last7Days: { dateStr: string; label: string; count: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const dateStr = `${yyyy}-${mm}-${dd}`;
      const count = habitLogsRows.filter(
        (l) => l.LogDate === dateStr && l.IsCompleted === "TRUE"
      ).length;
      last7Days.push({
        dateStr,
        label: `${dd}/${mm}`,
        count,
      });
    }

    // 4. Phân bổ tâm trạng trong Nhật ký
    const moodMap: Record<string, number> = {};
    journals.forEach((j) => {
      const mood = j.Mood || "Bình thường";
      moodMap[mood] = (moodMap[mood] || 0) + 1;
    });
    const moodStats = Object.entries(moodMap)
      .map(([mood, count]) => ({
        mood,
        count,
        percent:
          journals.length > 0 ? Math.round((count / journals.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return NextResponse.json({
      overview: {
        tasksTotal: tasks.length,
        tasksDone,
        tasksInProgress,
        tasksTodo,
        taskCompletionRate,
        goalsTotal: goals.length,
        goalsCompleted,
        avgGoalProgress,
        habitsTotal: habits.length,
        journalsTotal: journals.length,
        knowledgeTotal: knowledge.length,
      },
      tasksByCategory,
      last7Days,
      moodStats,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tạo báo cáo" },
      { status: 500 }
    );
  }
}