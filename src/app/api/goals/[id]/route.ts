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

    // Tự động tính lại % và trạng thái nếu có cập nhật CurrentValue & TargetValue
    if (body.CurrentValue !== undefined && body.TargetValue !== undefined) {
      const target = Number(body.TargetValue) || 1;
      const current = Math.max(0, Number(body.CurrentValue) || 0);
      const pct = Math.min(100, Math.round((current / target) * 100));
      updates.CurrentValue = String(current);
      updates.ProgressPercent = String(pct);
      updates.Status = pct >= 100 ? "Completed" : "In Progress";
    }

    const updated = await updateSheetRowById(
      accessToken,
      "GOALS",
      "GoalID",
      id,
      updates
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy mục tiêu" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi cập nhật mục tiêu" },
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

    const updated = await updateSheetRowById(
      accessToken,
      "GOALS",
      "GoalID",
      id,
      {
        IsDeleted: "TRUE",
        UpdatedAt: now,
      }
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy mục tiêu" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi xóa mục tiêu" },
      { status: 500 }
    );
  }
}