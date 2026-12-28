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

    const doneTasks = tasksRows.filter(
      (t) => t.IsDeleted !== "TRUE" && t.Status === "Done"
    );
    const completedGoals = goalsRows.filter(
      (g) =>
        g.IsDeleted !== "TRUE" &&
        (g.Status === "Completed" || Number(g.ProgressPercent) >= 100)
    );
    const activeHabits = habitsRows.filter((h) => h.IsDeleted !== "TRUE");
    const completedHabitLogs = habitLogsRows.filter(
      (l) => l.IsCompleted === "TRUE"
    );
    const journals = journalRows.filter((j) => j.IsDeleted !== "TRUE");

    // Tổng hợp các cột mốc (Mục tiêu đã hoàn thành + Việc đã xong mới nhất)
    const milestones = [
      ...completedGoals.map((g) => ({
        id: `goal-${g.GoalID}`,
        title: g.Title,
        type: "goal" as const,
        category: g.Category || "Mục tiêu",
        date: (g.UpdatedAt || g.EndDate || "").slice(0, 10),
        detail: `${g.CurrentValue}/${g.TargetValue} ${g.Unit}`,
      })),
      ...doneTasks
        .sort((a, b) => (b.UpdatedAt || "").localeCompare(a.UpdatedAt || ""))
        .slice(0, 10)
        .map((t) => ({
          id: `task-${t.TaskID}`,
          title: t.Title,
          type: "task" as const,
          category: t.Category || "Công việc",
          date: (t.UpdatedAt || t.DueDate || "").slice(0, 10),
          detail: "Hoàn thành công việc",
        })),
    ].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

    // Hệ thống Huy hiệu (Badges) tự động tính theo dữ liệu thật
    const badges = [
      {
        id: "first-task",
        title: "Khởi đầu thuận lợi",
        description: "Hoàn thành công việc đầu tiên",
        unlocked: doneTasks.length >= 1,
        progress: `${Math.min(doneTasks.length, 1)}/1 việc`,
        color: "blue",
      },
      {
        id: "task-master",
        title: "Người hành động",
        description: "Hoàn thành 10 công việc",
        unlocked: doneTasks.length >= 10,
        progress: `${Math.min(doneTasks.length, 10)}/10 việc`,
        color: "indigo",
      },
      {
        id: "goal-crusher",
        title: "Chinh phục mục tiêu",
        description: "Đạt 100% mục tiêu đầu tiên",
        unlocked: completedGoals.length >= 1,
        progress: `${Math.min(completedGoals.length, 1)}/1 mục tiêu`,
        color: "teal",
      },
      {
        id: "habit-starter",
        title: "Xây dựng kỷ luật",
        description: "Check-in thói quen 7 lần",
        unlocked: completedHabitLogs.length >= 7,
        progress: `${Math.min(completedHabitLogs.length, 7)}/7 lượt`,
        color: "orange",
      },
      {
        id: "habit-pro",
        title: "Bền bỉ vượt trội",
        description: "Check-in thói quen 30 lần",
        unlocked: completedHabitLogs.length >= 30,
        progress: `${Math.min(completedHabitLogs.length, 30)}/30 lượt`,
        color: "amber",
      },
      {
        id: "journal-writer",
        title: "Lưu giữ dấu ấn",
        description: "Viết ít nhất 5 bài nhật ký",
        unlocked: journals.length >= 5,
        progress: `${Math.min(journals.length, 5)}/5 bài`,
        color: "purple",
      },
    ];

    return NextResponse.json({
      summary: {
        doneTasksCount: doneTasks.length,
        completedGoalsCount: completedGoals.length,
        activeHabitsCount: activeHabits.length,
        totalCheckIns: completedHabitLogs.length,
        journalsCount: journals.length,
        unlockedBadgesCount: badges.filter((b) => b.unlocked).length,
        totalBadgesCount: badges.length,
      },
      badges,
      milestones,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tải dữ liệu thành tựu" },
      { status: 500 }
    );
  }
}