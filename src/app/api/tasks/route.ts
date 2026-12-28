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

    const rows = await readSheetRows(accessToken, "TASKS");
    const activeTasks = rows
      .filter((t) => t.IsDeleted !== "TRUE")
      .sort((a, b) => (b.CreatedAt || "").localeCompare(a.CreatedAt || ""));

    return NextResponse.json({ tasks: activeTasks });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tải danh sách công việc" },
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

    const newTask = {
      TaskID: randomUUID(),
      UserID: session.user?.email || "admin",
      Title: (body.Title || "").trim(),
      Description: (body.Description || "").trim(),
      Category: body.Category || "Cá nhân",
      StartDate: body.StartDate || "",
      DueDate: body.DueDate || "",
      Priority: body.Priority || "Medium",
      Status: body.Status || "Todo",
      Assignee: body.Assignee || "",
      GoalID: body.GoalID || "",
      Notes: body.Notes || "",
      Attachments: "",
      CompletedAt: "",
      CompletedBy: "",
      Recurrence: "",
      CreatedAt: now,
      UpdatedAt: now,
      IsDeleted: "FALSE",
    };

    if (!newTask.Title) {
      return NextResponse.json({ error: "Tiêu đề công việc không được để trống" }, { status: 400 });
    }

    await appendSheetRow(accessToken, "TASKS", newTask);
    return NextResponse.json({ task: newTask }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tạo công việc mới" },
      { status: 500 }
    );
  }
}