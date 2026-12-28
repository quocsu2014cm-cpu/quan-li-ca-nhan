import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { auth } from "@/lib/auth";
import {
  appendSheetRow,
  readSheetRows,
  updateSheetRowById,
} from "@/services/google-sheets.service";

export async function POST(req: Request) {
  try {
    const session = await auth();
    const accessToken = (session as any)?.accessToken;
    if (!session || !accessToken) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const { habitId, logDate } = await req.json();
    if (!habitId || !logDate) {
      return NextResponse.json(
        { error: "Thiếu habitId hoặc logDate" },
        { status: 400 }
      );
    }

    const logs = await readSheetRows(accessToken, "HABIT_LOGS");
    const existing = logs.find(
      (l) => l.HabitID === habitId && l.LogDate === logDate
    );
    const now = new Date().toISOString();

    if (existing) {
      const nextValue = existing.IsCompleted === "TRUE" ? "FALSE" : "TRUE";
      await updateSheetRowById(
        accessToken,
        "HABIT_LOGS",
        "LogID",
        existing.LogID,
        {
          IsCompleted: nextValue,
          UpdatedAt: now,
        }
      );
      return NextResponse.json({
        log: { ...existing, IsCompleted: nextValue, UpdatedAt: now },
      });
    } else {
      const newLog = {
        LogID: randomUUID(),
        HabitID: habitId,
        UserID: session.user?.email || "admin",
        LogDate: logDate,
        IsCompleted: "TRUE",
        Notes: "",
        CreatedAt: now,
        UpdatedAt: now,
      };
      await appendSheetRow(accessToken, "HABIT_LOGS", newLog);
      return NextResponse.json({ log: newLog }, { status: 201 });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi check-in thói quen" },
      { status: 500 }
    );
  }
}