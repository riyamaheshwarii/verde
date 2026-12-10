
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Leaf, Package } from "lucide-react";
import { prisma } from "@/lib/prisma";
export const instant = false;

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) notFound();

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  return (
    <main className="min-h-screen bg-[#faf9f6] px-6 py-12 text-[#263b2d]">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/"
          className="block text-center font-serif text-3xl tracking-[0.2em]"
        >
          VERDÉ
        </Link>

        <section className="mt-12 border border-[#e8e7df] bg-white p-7 text-center md:p-12">
          <CheckCircle2 size={58} className="mx-auto text-[#6e8b6c]" />

          <p className="mt-6 text-xs tracking-[0.3em] text-[#849181]">
            ORDER CONFIRMED
          </p>

          <h1 className="mt-3 font-serif text-4xl">
            Thank you, {order.customerName.split(" ")[0]}!
          </h1>

          <p className="mt-4 text-sm leading-7 text-[#788276]">
            Your order has been successfully placed. We appreciate
            you choosing thoughtful fashion.
          </p>

          <div className="mt-8 bg-[#f3f4ef] p-5">
            <p className="text-xs tracking-widest text-[#849181]">
              ORDER NUMBER
            </p>
            <p className="mt-2 font-medium tracking-wider">
              {order.orderNumber}
            </p>
          </div>

          <div className="mt-8 text-left">
            <h2 className="font-serif text-2xl">Order details</h2>

            <div className="mt-5 space-y-5">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-4 border-b border-[#e8e7df] pb-4"
                >
                  <div>
                    <p className="font-medium">{item.productName}</p>
                    <p className="mt-1 text-xs text-[#849181]">
                      {item.color} / {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm">
                    {formatPrice(Number(item.price) * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#788276]">Subtotal</span>
                <span>{formatPrice(Number(order.subtotal))}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-[#788276]">Shipping</span>
                <span>
                  {Number(order.shippingCharge) === 0
                    ? "FREE"
                    : formatPrice(Number(order.shippingCharge))}
                </span>
              </div>

              <div className="flex justify-between border-t border-[#e8e7df] pt-4 text-base font-semibold">
                <span>Total</span>
                <span>{formatPrice(Number(order.total))}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-[#e8e7df] pt-7 text-left">
            <h2 className="font-serif text-xl">Delivery address</h2>
            <p className="mt-3 text-sm leading-7 text-[#788276]">
              {order.customerName}
              <br />
              {order.address}
              {order.apartment && (
                <>
                  <br />
                  {order.apartment}
                </>
              )}
              <br />
              {order.city}, {order.state} – {order.postalCode}
              <br />
              {order.phone}
            </p>
          </div>

          <div className="mt-7 bg-[#f3f4ef] p-5 text-left">
            <p className="text-sm font-medium">Payment information</p>
            <p className="mt-2 text-sm text-[#788276]">
              Method: {order.paymentMethod.replaceAll("_", " ")}
            </p>
            <p className="mt-1 text-sm text-[#788276]">
              Status: {order.paymentStatus.replaceAll("_", " ")}
            </p>
            <p className="mt-2 text-xs leading-6 text-[#9a9a90]">
              Demo online payments are simulated and do not represent
              an actual financial transaction.
            </p>
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-[#849181]">
            <Package size={16} />
            Your order is placed.
          </div>

          <Link
            href="/shop"
            className="mt-8 inline-block w-full bg-[#536d55] px-6 py-4 text-xs tracking-[0.2em] text-white transition hover:bg-[#3f5842]"
          >
            CONTINUE SHOPPING
          </Link>
        </section>

        <p className="mt-6 flex items-center justify-center gap-2 text-xs text-[#849181]">
          <Leaf size={15} />
          Thank you for making a more conscious choice.
        </p>
      </div>
    </main>
  );
}
