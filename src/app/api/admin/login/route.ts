
import { NextRequest, NextResponse } from "next/server";
import {
  createAdminToken,
  ADMIN_COOKIE_NAME,
} from "@/lib/admin-auth";
import { timingSafeEqual } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json();

    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword || typeof password !== "string") {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      );
    }

    const provided = Buffer.from(password);
    const expected = Buffer.from(adminPassword);

    const isValid =
      provided.length === expected.length &&
      timingSafeEqual(provided, expected);

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid credentials." },
        { status: 401 }
      );
    }

    const token = createAdminToken();

    const response = NextResponse.json({
      success: true,
      message: "Admin login successful.",
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 8 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process login." },
      { status: 500 }
    );
  }
}
