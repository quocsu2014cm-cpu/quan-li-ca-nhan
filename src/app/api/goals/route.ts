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

    const rows = await readSheetRows(accessToken, "GOALS");
    const activeGoals = rows
      .filter((g) => g.IsDeleted !== "TRUE")
      .sort((a, b) => (b.CreatedAt || "").localeCompare(a.CreatedAt || ""));

    return NextResponse.json({ goals: activeGoals });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tải danh sách mục tiêu" },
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

    const targetValue = Number(body.TargetValue) || 100;
    const currentValue = Number(body.CurrentValue) || 0;
    const progressPercent = Math.min(
      100,
      Math.max(0, Math.round((currentValue / targetValue) * 100))
    );

    const newGoal = {
      GoalID: randomUUID(),
      UserID: session.user?.email || "admin",
      Title: (body.Title || "").trim(),
      Description: (body.Description || "").trim(),
      Category: body.Category || "Cá nhân",
      PeriodType: body.PeriodType || "Tháng",
      StartDate: body.StartDate || "",
      EndDate: body.EndDate || "",
      Priority: body.Priority || "Medium",
      TargetValue: String(targetValue),
      CurrentValue: String(currentValue),
      Unit: (body.Unit || "%").trim(),
      ProgressPercent: String(progressPercent),
      Status: progressPercent >= 100 ? "Completed" : body.Status || "In Progress",
      Notes: body.Notes || "",
      CreatedAt: now,
      UpdatedAt: now,
      IsDeleted: "FALSE",
    };

    if (!newGoal.Title) {
      return NextResponse.json(
        { error: "Tên mục tiêu không được để trống" },
        { status: 400 }
      );
    }

    await appendSheetRow(accessToken, "GOALS", newGoal);
    return NextResponse.json({ goal: newGoal }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tạo mục tiêu mới" },
      { status: 500 }
    );
  }
}