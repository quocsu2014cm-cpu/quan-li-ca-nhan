import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { password } = await req.json();
    const correctPassword = process.env.APP_LOCK_PASSWORD;

    if (!correctPassword) {
      return NextResponse.json(
        { error: "Chưa cấu hình APP_LOCK_PASSWORD" },
        { status: 500 }
      );
    }

    if (password !== correctPassword) {
      return NextResponse.json(
        { error: "Mật khẩu không đúng" },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ success: true });
    // Lưu cookie mở khóa trong 24 giờ
    res.cookies.set("ph_unlocked", "1", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Lỗi xác thực" }, { status: 400 });
  }
}