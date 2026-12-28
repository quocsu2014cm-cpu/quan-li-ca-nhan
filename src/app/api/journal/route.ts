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

    const rows = await readSheetRows(accessToken, "JOURNAL");
    const entries = rows
      .filter((j) => j.IsDeleted !== "TRUE")
      .sort((a, b) => (b.EntryDate || b.CreatedAt || "").localeCompare(a.EntryDate || a.CreatedAt || ""));

    return NextResponse.json({ entries });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tải nhật ký" },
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

    const newEntry = {
      JournalID: randomUUID(),
      UserID: session.user?.email || "admin",
      Title: (body.Title || "").trim(),
      Content: (body.Content || "").trim(),
      EntryDate: body.EntryDate || today,
      Category: body.Category || "Cá nhân",
      Mood: body.Mood || "Bình thường",
      Tags: (body.Tags || "").trim(),
      Images: "",
      Attachments: "",
      IsFavorite: "FALSE",
      CreatedAt: now,
      UpdatedAt: now,
      IsDeleted: "FALSE",
    };

    if (!newEntry.Title || !newEntry.Content) {
      return NextResponse.json(
        { error: "Tiêu đề và nội dung nhật ký không được để trống" },
        { status: 400 }
      );
    }

    await appendSheetRow(accessToken, "JOURNAL", newEntry);
    return NextResponse.json({ entry: newEntry }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi lưu nhật ký mới" },
      { status: 500 }
    );
  }
}