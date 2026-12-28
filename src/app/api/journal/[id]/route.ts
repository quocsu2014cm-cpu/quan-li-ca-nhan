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

    const updated = await updateSheetRowById(
      accessToken,
      "JOURNAL",
      "JournalID",
      id,
      {
        ...body,
        UpdatedAt: now,
      }
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy bài nhật ký" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi cập nhật nhật ký" },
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
      "JOURNAL",
      "JournalID",
      id,
      {
        IsDeleted: "TRUE",
        UpdatedAt: now,
      }
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy bài nhật ký" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi xóa nhật ký" },
      { status: 500 }
    );
  }
}