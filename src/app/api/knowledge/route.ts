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

    const rows = await readSheetRows(accessToken, "KNOWLEDGE");
    const items = rows
      .filter((k) => k.IsDeleted !== "TRUE")
      .sort((a, b) => {
        if (a.IsPinned === "TRUE" && b.IsPinned !== "TRUE") return -1;
        if (a.IsPinned !== "TRUE" && b.IsPinned === "TRUE") return 1;
        return (b.CreatedAt || "").localeCompare(a.CreatedAt || "");
      });

    return NextResponse.json({ items });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tải kho kiến thức" },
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

    const newItem = {
      KnowledgeID: randomUUID(),
      UserID: session.user?.email || "admin",
      Title: (body.Title || "").trim(),
      Category: body.Category || "Công việc",
      Content: (body.Content || "").trim(),
      Url: (body.Url || "").trim(),
      Tags: (body.Tags || "").trim(),
      IsPinned: "FALSE",
      CreatedAt: now,
      UpdatedAt: now,
      IsDeleted: "FALSE",
    };

    if (!newItem.Title) {
      return NextResponse.json(
        { error: "Tiêu đề kiến thức không được để trống" },
        { status: 400 }
      );
    }

    await appendSheetRow(accessToken, "KNOWLEDGE", newItem);
    return NextResponse.json({ item: newItem }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi lưu kiến thức mới" },
      { status: 500 }
    );
  }
}