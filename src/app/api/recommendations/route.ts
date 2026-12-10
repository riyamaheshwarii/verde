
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

    const products = await prisma.product.findMany({
      where: { isActive: true, stock: { gt: 0 } },
      take: 100,
    });

    const recommendations = products.map((product) => {
      let score = 0;
      const reasons: string[] = [];

      if (profile) {
        const categories = profile.preferredCategories.map((v) => v.toLowerCase());
        const colors = profile.preferredColors.map((v) => v.toLowerCase());
        const styles = profile.stylePreferences.map((v) => v.toLowerCase());

        if (categories.includes(product.category.toLowerCase())) {
          score += 5;
          reasons.push("Matches your favourite category");
        }

        if (product.colors.some((c) => colors.includes(c.toLowerCase()))) {
          score += 3;
          reasons.push("Matches your preferred colours");
        }

        if (
          profile.budgetMin !== null &&
          profile.budgetMax !== null &&
          Number(product.price) >= Number(profile.budgetMin) &&
          Number(product.price) <= Number(profile.budgetMax)
        ) {
          score += 3;
          reasons.push("Within your preferred budget");
        }

        if (
          profile.sustainabilityPriority >= 4 &&
          product.sustainabilityScore >= 75
        ) {
          score += 3;
          reasons.push("Higher sustainability score");
        }

        if (
          styles.some((style) =>
            `${product.name} ${product.description} ${product.category}`
              .toLowerCase()
              .includes(style)
          )
        ) {
          score += 2;
          reasons.push("Matches your style aesthetic");
        }
      }

      if (product.isFeatured) score += 1;

      return {
        id: product.id,
        slug: product.slug,
        name: product.name,
        category: product.category,
        price: Number(product.price),
        image: product.images[0] || null,
        sustainabilityScore: product.sustainabilityScore,
        reason: reasons[0] || "A thoughtfully selected VERDÉ piece",
        score,
      };
    });

    recommendations.sort(
      (a, b) => b.score - a.score
    );

    return NextResponse.json({
      personalized: Boolean(profile),
      recommendations: recommendations.slice(0, 4),
    });
  } catch (error) {
    console.error("Recommendations error:", error);
    return NextResponse.json(
      { error: "Could not load recommendations" },
      { status: 500 }
    );
  }
}
