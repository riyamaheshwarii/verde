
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

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      products.map((product) => ({
        ...product,
        price: Number(product.price),
        compareAtPrice: product.compareAtPrice
          ? Number(product.compareAtPrice)
          : null,
      }))
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to fetch products." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const {
      name,
      slug,
      description,
      category,
      brand,
      price,
      materials,
      colors,
      sizes,
      images,
      stock,
      sustainabilityScore,
      isFeatured,
    } = body;

    if (
      !name ||
      !slug ||
      !description ||
      !category ||
      !brand ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      !Array.isArray(materials) ||
      !Array.isArray(colors) ||
      !Array.isArray(sizes) ||
      !Array.isArray(images)
    ) {
      return NextResponse.json(
        { error: "Please provide valid product details." },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        category,
        brand,
        price: Number(price),
        materials,
        colors,
        sizes,
        images,
        stock: Math.max(0, Math.floor(Number(stock) || 0)),
        sustainabilityScore: Math.min(
          100,
          Math.max(0, Math.floor(Number(sustainabilityScore) || 0))
        ),
        isFeatured: Boolean(isFeatured),
      },
    });

    return NextResponse.json(
      {
        ...product,
        price: Number(product.price),
        compareAtPrice: product.compareAtPrice
          ? Number(product.compareAtPrice)
          : null,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin product creation error:", error);

    return NextResponse.json(
      { error: "Unable to create product. Check whether the slug already exists." },
      { status: 500 }
    );
  }
}
