
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { prisma } from "@/lib/prisma";

export const instant = false;

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key is missing. Check your .env file." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const message = body.message;

    if (
      typeof message !== "string" ||
      message.trim().length === 0 ||
      message.length > 1000
    ) {
      return NextResponse.json(
        { error: "Please enter a valid fashion question (maximum 1000 characters)." },
        { status: 400 }
      );
    }

    // Fetch real, available products from Supabase
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        stock: { gt: 0 },
      },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        category: true,
        brand: true,
        price: true,
        materials: true,
        colors: true,
        sizes: true,
        sustainabilityScore: true,
        stock: true,
        images: true,
      },
      orderBy: {
        isFeatured: "desc",
      },
      take: 50,
    });

    if (products.length === 0) {
      return NextResponse.json({
        reply: "Our collection is being refreshed! Please check back soon.",
        recommendations: [],
      });
    }

    const productCatalog = products.map((product) => ({
      id: product.id,
      slug: product.slug,
      name: product.name,
      description: product.description,
      category: product.category,
      brand: product.brand,
      price: Number(product.price),
      materials: product.materials,
      colors: product.colors,
      sizes: product.sizes,
      sustainabilityScore: product.sustainabilityScore,
      stock: product.stock,
      image: product.images[0] || null,
    }));

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
You are VERDÉ's AI Personal Stylist, a friendly, knowledgeable
and fashionable assistant for a sustainable fashion store.

A customer has asked:
"${message.trim()}"

Here is the REAL product catalogue currently available in our store:
${JSON.stringify(productCatalog)}

YOUR RULES:

1. Recommend products ONLY from the supplied catalogue.
2. Never invent product names, prices, materials, colours or availability.
3. Respect the customer's budget, occasion, style and colour preferences.
4. If the budget is insufficient for available products, explain that honestly.
5. Explain why each recommended product suits the customer's request.
6. You may suggest combinations of products from the catalogue.
7. Be conversational, concise, helpful and fashionable.
8. Do not claim that sustainability scores are independent certifications.

Respond ONLY with valid JSON in this format:

{
  "reply": "Your conversational styling advice here.",
  "recommendations": [
    {
      "slug": "exact-product-slug-from-catalogue",
      "reason": "Why this product matches the customer"
    }
  ]
}

Return an empty recommendations array if no products are suitable.
Do not include markdown code fences.
      `,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = response.text;

    if (!rawText) {
      throw new Error("Gemini returned an empty response.");
    }

    const parsed = JSON.parse(rawText);

    const validSlugs = new Set(products.map((product) => product.slug));

    const recommendations = Array.isArray(parsed.recommendations)
      ? parsed.recommendations
          .filter(
            (item: { slug?: string }) =>
              typeof item.slug === "string" &&
              validSlugs.has(item.slug)
          )
          .slice(0, 5)
          .map((item: { slug: string; reason?: string }) => {
            const product = productCatalog.find(
              (p) => p.slug === item.slug
            );

            return {
              ...product,
              reason:
                typeof item.reason === "string"
                  ? item.reason
                  : "A match for your style preferences.",
            };
          })
      : [];

    return NextResponse.json({
      reply:
        typeof parsed.reply === "string"
          ? parsed.reply
          : "Here are some pieces you might like!",
      recommendations,
    });
  } catch (error) {
    console.error("VERDÉ AI Stylist Error:", error);

    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error
        ? Number(error.status)
        : 500;

    if (status === 503) {
      return NextResponse.json(
        {
          error:
            "Our AI stylist is experiencing high demand. Please try again in a few minutes.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        error:
          "Our AI stylist is temporarily unavailable. Please try again.",
      },
      { status: 500 }
    );
  }
}