
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const instant = false;

export async function GET(request: NextRequest) {
  try {
    const guestId = request.nextUrl.searchParams.get("guestId");

    if (!guestId || guestId.length > 100) {
      return NextResponse.json({ error: "Invalid guest ID" }, { status: 400 });
    }

    const profile = await prisma.customerProfile.findUnique({
      where: { userId: guestId },
    });

    return NextResponse.json({ profile });
  } catch (error) {
    console.error("Profile GET error:", error);
    return NextResponse.json(
      { error: "Could not load profile" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      guestId,
      stylePreferences,
      preferredColors,
      preferredCategories,
      budgetMin,
      budgetMax,
      sustainabilityPriority,
    } = body;

    if (
      typeof guestId !== "string" ||
      guestId.length < 10 ||
      guestId.length > 100 ||
      typeof stylePreferences !== "string" ||
      !Array.isArray(preferredColors) ||
      !Array.isArray(preferredCategories)
    ) {
      return NextResponse.json(
        { error: "Invalid profile data" },
        { status: 400 }
      );
    }

    const min = Number(budgetMin);
    const max = Number(budgetMax);

    if (
      !Number.isFinite(min) ||
      !Number.isFinite(max) ||
      min < 0 ||
      max < min ||
      max > 1000000
    ) {
      return NextResponse.json(
        { error: "Invalid budget range" },
        { status: 400 }
      );
    }

    const cleanStyles = [stylePreferences];
    const cleanColors = preferredColors.filter(
      (value: unknown): value is string => typeof value === "string"
    );
    const cleanCategories = preferredCategories.filter(
      (value: unknown): value is string => typeof value === "string"
    );

    const profile = await prisma.customerProfile.upsert({
      where: { userId: guestId },

      update: {
        stylePreferences: cleanStyles,
        preferredColors: cleanColors,
        preferredCategories: cleanCategories,
        budgetMin: min,
        budgetMax: max,
        sustainabilityPriority: sustainabilityPriority ? 1 : 0,
      },

      create: {
        userId: guestId,
        stylePreferences: cleanStyles,
        preferredColors: cleanColors,
        preferredCategories: cleanCategories,
        budgetMin: min,
        budgetMax: max,
        sustainabilityPriority: sustainabilityPriority ? 1 : 0,
      },
    });

    return NextResponse.json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error("Profile POST error:", error);

    return NextResponse.json(
      { error: "Could not save profile" },
      { status: 500 }
    );
  }
}
