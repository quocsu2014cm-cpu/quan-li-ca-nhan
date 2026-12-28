import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { auth } from "@/lib/auth";
import { appendSheetRow, readSheetRows } from "@/services/google-sheets.service";

export async function GET() {
  try {
    const session = await auth();
    const accessToken = (session as any)?.accessToken;
    if (!session || !accessToken) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const [habitRows, logRows] = await Promise.all([
      readSheetRows(accessToken, "HABITS"),
      readSheetRows(accessToken, "HABIT_LOGS"),
    ]);

    const activeHabits = habitRows
      .filter((h) => h.IsDeleted !== "TRUE")
      .sort((a, b) => (b.CreatedAt || "").localeCompare(a.CreatedAt || ""));

    return NextResponse.json({
      habits: activeHabits,
      logs: logRows,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tải danh sách thói quen" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    const accessToken = (session as any)?.accessToken;
    if (!session || !accessToken) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const body = await req.json();
    const now = new Date().toISOString();
    const today = now.slice(0, 10);

    const newHabit = {
      HabitID: randomUUID(),
      UserID: session.user?.email || "admin",
      Name: (body.Name || "").trim(),
      Description: (body.Description || "").trim(),
      Frequency: body.Frequency || "Hằng ngày",
      StartDate: body.StartDate || today,
      Target: (body.Target || "1 lần/ngày").trim(),
      Status: "Active",
      CreatedAt: now,
      UpdatedAt: now,
      IsDeleted: "FALSE",
    };

    if (!newHabit.Name) {
      return NextResponse.json(
        { error: "Tên thói quen không được để trống" },
        { status: 400 }
      );
    }

    await appendSheetRow(accessToken, "HABITS", newHabit);
    return NextResponse.json({ habit: newHabit }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tạo thói quen mới" },
      { status: 500 }
    );
  }
}