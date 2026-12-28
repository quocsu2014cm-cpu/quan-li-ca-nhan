import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { setupDatabase } from "@/services/google-sheets.service";

export async function GET() {
  try {
    const session = await auth();
    const accessToken = (session as any)?.accessToken;

    if (!session || !accessToken) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập Google trước khi chạy Setup." },
        { status: 401 }
      );
    }

    const result = await setupDatabase(accessToken);
    return NextResponse.json({
      message: "Khởi tạo cơ sở dữ liệu thành công!",
      ...result,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Lỗi không xác định khi setup database." },
      { status: 500 }
    );
  }
}