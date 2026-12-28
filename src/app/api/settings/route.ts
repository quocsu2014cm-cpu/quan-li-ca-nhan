import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { readSheetRows } from "@/services/google-sheets.service";

const REQUIRED_SHEETS = [
  "TASKS",
  "GOALS",
  "HABITS",
  "HABIT_LOGS",
  "JOURNAL",
  "KNOWLEDGE",
];

export async function GET() {
  try {
    const session = await auth();
    const accessToken = (session as any)?.accessToken;
    if (!session || !accessToken) {
      return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
    }

    const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID || "";
    const driveFolderId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID || "";
    const adminEmail = process.env.ADMIN_EMAIL || "";

    // Kiểm tra kết nối và đếm số dòng của từng sheet
    const sheetStatuses = await Promise.all(
      REQUIRED_SHEETS.map(async (sheetName) => {
        try {
          const rows = await readSheetRows(accessToken, sheetName);
          const activeCount = rows.filter((r) => r.IsDeleted !== "TRUE").length;
          return { name: sheetName, ok: true, count: activeCount };
        } catch (err: any) {
          return {
            name: sheetName,
            ok: false,
            count: 0,
            error: err?.message || "Chưa tìm thấy sheet",
          };
        }
      })
    );

    return NextResponse.json({
      user: {
        name: session.user?.name || "Người dùng",
        email: session.user?.email || "",
        image: session.user?.image || "",
        role:
          session.user?.email &&
          adminEmail &&
          session.user.email.toLowerCase() === adminEmail.toLowerCase()
            ? "Admin"
            : "Member",
      },
      links: {
        spreadsheetUrl: spreadsheetId
          ? `https://docs.google.com/spreadsheets/d/${spreadsheetId}`
          : "",
        driveUrl: driveFolderId
          ? `https://drive.google.com/drive/folders/${driveFolderId}`
          : "",
      },
      sheets: sheetStatuses,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi khi tải cài đặt" },
      { status: 500 }
    );
  }
}