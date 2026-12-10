import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";

type CheckoutItem = {
  productId: string;
  quantity: number;
  size: string;
  color: string;
};

type CheckoutBody = {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  apartment?: string;
  city: string;
  state: string;
  postalCode: string;
  paymentMethod: "DEMO_UPI" | "DEMO_CARD" | "CASH_ON_DELIVERY";
  items: CheckoutItem[];
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CheckoutBody;

    const requiredFields = [
      body.customerName,
      body.email,
      body.phone,
      body.address,
      body.city,
      body.state,
      body.postalCode,
    ];

    if (requiredFields.some((value) => !value?.trim())) {
      return NextResponse.json(
        { error: "Please complete all required delivery fields." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!/^\d{10}$/.test(body.phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    if (!/^\d{6}$/.test(body.postalCode)) {
      return NextResponse.json(
        { error: "Please enter a valid 6-digit PIN code." },
        { status: 400 }
      );
    }

    if (
      !["DEMO_UPI", "DEMO_CARD", "CASH_ON_DELIVERY"].includes(
        body.paymentMethod
      )
    ) {
      return NextResponse.json(
        { error: "Invalid payment method." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Your shopping bag is empty." },
        { status: 400 }
      );
    }

    if (
      body.items.some(
        (item) =>
          !item.productId ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          !item.size?.trim() ||
          !item.color?.trim()
      )
    ) {
      return NextResponse.json(
        { error: "One or more cart items are invalid." },
        { status: 400 }
      );
    }

    const orderNumber = `VRD-${Date.now()}-${randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const order = await prisma.$transaction(async (tx) => {
      let subtotal = 0;

      const orderItems = [];

      for (const item of body.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product || !product.isActive) {
          throw new Error("A product in your cart is no longer available.");
        }

        if (product.stock < item.quantity) {
          throw new Error(
            `${product.name} does not have enough stock. Available: ${product.stock}.`
          );
        }

        if (
          !product.sizes.includes(item.size) ||
          !product.colors.includes(item.color)
        ) {
          throw new Error(
            `The selected size or colour for ${product.name} is unavailable.`
          );
        }

        const updated = await tx.product.updateMany({
          where: {
            id: product.id,
            isActive: true,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        if (updated.count !== 1) {
          throw new Error(
            `Stock changed for ${product.name}. Please review your cart.`
          );
        }

        const price = Number(product.price);
        subtotal += price * item.quantity;

        orderItems.push({
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          image: product.images[0] || "",
          price: product.price,
          quantity: item.quantity,
          size: item.size,
          color: item.color,
        });
      }

      const shippingCharge = subtotal >= 2500 ? 0 : 99;
      const total = subtotal + shippingCharge;

      const isCod = body.paymentMethod === "CASH_ON_DELIVERY";

      return tx.order.create({
        data: {
          orderNumber,
          customerName: body.customerName.trim(),
          email: body.email.trim().toLowerCase(),
          phone: body.phone.trim(),
          address: body.address.trim(),
          apartment: body.apartment?.trim() || null,
          city: body.city.trim(),
          state: body.state.trim(),
          postalCode: body.postalCode.trim(),
          country: "India",
          subtotal,
          shippingCharge,
          total,
          status: "PLACED",
          paymentMethod: body.paymentMethod,
          paymentStatus: isCod ? "COD_PENDING" : "PAID",
          items: {
            create: orderItems,
          },
        },
        select: {
          orderNumber: true,
          total: true,
          paymentStatus: true,
        },
      });
    });

    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
      total: Number(order.total),
      paymentStatus: order.paymentStatus,
      message:
        body.paymentMethod === "CASH_ON_DELIVERY"
          ? "Your order has been placed. Pay when it is delivered."
          : "Demo payment successful. Your order has been placed.",
    });
  } catch (error) {
    console.error("Checkout error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong while placing your order.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}
