import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateSheetRowById } from "@/services/google-sheets.service";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const accessToken = (session as any)?.accessToken;
    if (!session || !accessToken) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const now = new Date().toISOString();

    const updates: Record<string, string> = {
      ...body,
      UpdatedAt: now,
    };

    if (body.Status === "Done") {
      updates.CompletedAt = now;
      updates.CompletedBy = session.user?.email || "admin";
    } else if (body.Status && body.Status !== "Done") {
      updates.CompletedAt = "";
      updates.CompletedBy = "";
    }

    const updated = await updateSheetRowById(accessToken, "TASKS", "TaskID", id, updates);
    if (!updated) {
      return NextResponse.json({ error: "Không tìm thấy công việc" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi cập nhật công việc" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const accessToken = (session as any)?.accessToken;
    if (!session || !accessToken) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const { id } = await context.params;
    const now = new Date().toISOString();

    // Xóa mềm để có thể khôi phục khi cần
    const updated = await updateSheetRowById(accessToken, "TASKS", "TaskID", id, {
      IsDeleted: "TRUE",
      UpdatedAt: now,
    });

    if (!updated) {
      return NextResponse.json({ error: "Không tìm thấy công việc" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi xóa công việc" },
      { status: 500 }
    );
  }
}