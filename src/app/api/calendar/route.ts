import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { readSheetRows } from "@/services/google-sheets.service";

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  type: "task" | "goal" | "journal";
  status?: string;
  category?: string;
}

export async function GET() {
  try {
    const session = await auth();
    const accessToken = (session as any)?.accessToken;
    if (!session || !accessToken) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const [tasksRows, goalsRows, journalRows] = await Promise.all([
      readSheetRows(accessToken, "TASKS"),
      readSheetRows(accessToken, "GOALS"),
      readSheetRows(accessToken, "JOURNAL"),
    ]);

    const events: CalendarEvent[] = [];

    // 1. Công việc có hạn (DueDate)
    tasksRows
      .filter((t) => t.IsDeleted !== "TRUE" && t.DueDate)
      .forEach((t) => {
        events.push({
          id: `task-${t.TaskID}`,
          title: t.Title,
          date: t.DueDate.slice(0, 10),
          type: "task",
          status: t.Status,
          category: t.Category,
        });
      });

    // 2. Mục tiêu có ngày đích (EndDate)
    goalsRows
      .filter((g) => g.IsDeleted !== "TRUE" && g.EndDate)
      .forEach((g) => {
        events.push({
          id: `goal-${g.GoalID}`,
          title: g.Title,
          date: g.EndDate.slice(0, 10),
          type: "goal",
          status: g.Status,
          category: g.Category,
        });
      });

    // 3. Nhật ký theo ngày viết (EntryDate)
    journalRows
      .filter((j) => j.IsDeleted !== "TRUE" && j.EntryDate)
      .forEach((j) => {
        events.push({
          id: `journal-${j.JournalID}`,
          title: j.Title,
          date: j.EntryDate.slice(0, 10),
          type: "journal",
          category: j.Mood || j.Category,
        });
      });

    return NextResponse.json({ events });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tải dữ liệu lịch" },
      { status: 500 }
    );
  }
}