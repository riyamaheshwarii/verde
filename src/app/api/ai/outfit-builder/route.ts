
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { prisma } from "@/lib/prisma";

export const instant = false;

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is missing." },
        { status: 500 }
      );
    }

    const body = await request.json();

    const occasion = String(body.occasion || "").trim();
    const aesthetic = String(body.aesthetic || "").trim();
    const budget = Number(body.budget);
    const guestId = typeof body.guestId === "string"
      ? body.guestId
      : "";

    if (
      !occasion ||
      occasion.length > 100 ||
      !aesthetic ||
      aesthetic.length > 100 ||
      !Number.isFinite(budget) ||
      budget <= 0 ||
      budget > 1000000
    ) {
      return NextResponse.json(
        { error: "Please enter a valid occasion, style and budget." },
        { status: 400 }
      );
    }

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        stock: { gt: 0 },
        price: { lte: budget },
      },
      orderBy: { isFeatured: "desc" },
      take: 50,
    });

    if (products.length === 0) {
      return NextResponse.json(
        { error: "We couldn't find available products within this budget. Try increasing it." },
        { status: 404 }
      );
    }

    let profile = null;

    if (guestId && guestId.length <= 100) {
      profile = await prisma.customerProfile.findUnique({
        where: { userId: guestId },
      });
    }

    const profileContext = profile
      ? `
        Customer's saved preferences:
        Style: ${profile.stylePreferences.join(", ")}
        Favourite colours: ${profile.preferredColors.join(", ")}
        Favourite categories: ${profile.preferredCategories.join(", ")}
        Preferred budget: ₹${Number(profile.budgetMin)} - ₹${Number(profile.budgetMax)}
        Sustainability priority: ${profile.sustainabilityPriority ? "High" : "Normal"}
      `
      : "No saved customer preferences.";

    const catalog = products.map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category,
      price: Number(p.price),
      description: p.description,
      colors: p.colors,
      sizes: p.sizes,
      materials: p.materials,
      sustainabilityScore: p.sustainabilityScore,
    }));

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
You are VERDÉ's professional AI fashion stylist.

Create a coordinated outfit for:
Occasion: ${occasion}
Requested aesthetic: ${aesthetic}
Maximum total budget: ₹${budget}

${profileContext}

Available product catalogue:
${JSON.stringify(catalog)}

Rules:
1. Recommend ONLY products using exact slugs from the catalogue.
2. Never invent products, prices, colours, or availability.
3. The combined price must not exceed ₹${budget}.
4. Choose 2 to 4 products when suitable products are available.
5. Create a coordinated outfit, not random products.
6. Consider the customer's saved preferences.
7. Prioritise higher sustainability scores when sustainability is important.
8. If only one suitable product exists, recommend one rather than inventing others.
9. Return valid JSON only, with this structure:

{
  "outfitName": "A short outfit name",
  "intro": "A short explanation of the outfit",
  "items": [
    {
      "slug": "exact-product-slug",
      "role": "How this item fits the outfit",
      "reason": "Why it was selected"
    }
  ],
  "stylingTip": "A practical styling suggestion"
}
      `,
      config: {
        responseMimeType: "application/json",
      },
    });

    if (!response.text) {
      throw new Error("AI returned an empty response.");
    }

    const parsed = JSON.parse(response.text);

    const validProducts = new Map(
      products.map((product) => [product.slug, product])
    );

    const seen = new Set<string>();

    const items = Array.isArray(parsed.items)
      ? parsed.items
          .filter((item: { slug?: string }) => {
            if (
              typeof item.slug !== "string" ||
              !validProducts.has(item.slug) ||
              seen.has(item.slug)
            ) {
              return false;
            }

            seen.add(item.slug);
            return true;
          })
          .map((item: {
            slug: string;
            role?: string;
            reason?: string;
          }) => {
            const product = validProducts.get(item.slug)!;

            return {
              id: product.id,
              slug: product.slug,
              name: product.name,
              category: product.category,
              price: Number(product.price),
              image: product.images[0] || null,
              role: String(item.role || "Outfit essential"),
              reason: String(item.reason || "Selected for your outfit."),
            };
          })
      : [];

    const total = items.reduce(
      (sum: number, item: { price: number }) => sum + item.price,
      0
    );

    if (items.length === 0 || total > budget) {
      return NextResponse.json(
        { error: "We couldn't create a suitable outfit within that budget. Please try another budget or occasion." },
        { status: 422 }
      );
    }

    return NextResponse.json({
      outfitName: parsed.outfitName || "Your VERDÉ Edit",
      intro: parsed.intro || "A look curated around your style.",
      items,
      total,
      stylingTip: parsed.stylingTip || "Wear it with confidence.",
    });
  } catch (error) {
    console.error("Outfit Builder Error:", error);

    const status =
      typeof error === "object" && error !== null && "status" in error
        ? Number(error.status)
        : 500;

    return NextResponse.json(
      {
        error: status === 503
          ? "Our AI stylist is experiencing high demand. Please try again."
          : "Unable to generate your outfit right now. Please try again.",
      },
      { status: status === 503 ? 503 : 500 }
    );
  }
}
