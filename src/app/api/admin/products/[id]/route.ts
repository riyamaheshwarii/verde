
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminToken,
} from "@/lib/admin-auth";

async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;

  return token ? verifyAdminToken(token) : false;
}

type Context = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  { params }: Context
) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();

    const allowedFields = [
      "name",
      "description",
      "category",
      "brand",
      "price",
      "stock",
      "sustainabilityScore",
      "isFeatured",
      "isActive",
    ] as const;

    const data: Record<string, string | number | boolean> = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        const value = body[field];

        if (
          ["name", "description", "category", "brand"].includes(field) &&
          typeof value !== "string"
        ) {
          return NextResponse.json(
            { error: `Invalid value for ${field}.` },
            { status: 400 }
          );
        }

        if (field === "price") {
          if (!Number.isFinite(Number(value)) || Number(value) < 0) {
            return NextResponse.json(
              { error: "Invalid price." },
              { status: 400 }
            );
          }
          data.price = Number(value);
        } else if (
          field === "stock" ||
          field === "sustainabilityScore"
        ) {
          const numberValue = Number(value);
          if (
            !Number.isInteger(numberValue) ||
            numberValue < 0 ||
            (field === "sustainabilityScore" && numberValue > 100)
          ) {
            return NextResponse.json(
              { error: `Invalid value for ${field}.` },
              { status: 400 }
            );
          }
          data[field] = numberValue;
        } else if (field === "isFeatured" || field === "isActive") {
          if (typeof value !== "boolean") {
            return NextResponse.json(
              { error: `Invalid value for ${field}.` },
              { status: 400 }
            );
          }
          data[field] = value;
        } else {
          data[field] = value as string;
        }
      }
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided." },
        { status: 400 }
      );
    }

    const product = await prisma.product.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      ...product,
      price: Number(product.price),
      compareAtPrice: product.compareAtPrice
        ? Number(product.compareAtPrice)
        : null,
    });
  } catch (error) {
    console.error("Admin product update error:", error);

    return NextResponse.json(
      { error: "Unable to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: Context
) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;

    const product = await prisma.product.update({
      where: { id },
      data: { isActive: false },
    });

    return NextResponse.json({
      success: true,
      productId: product.id,
    });
  } catch (error) {
    console.error("Admin product deactivation error:", error);

    return NextResponse.json(
      { error: "Unable to deactivate product." },
      { status: 500 }
    );
  }
}
