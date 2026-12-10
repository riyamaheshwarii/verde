
"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from "lucide-react";
import { useCartStore } from "@/store/cart-store";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  useEffect(() => {
    useCartStore.persist.rehydrate();
  }, []);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#263b2d]">
      <header className="flex items-center justify-between border-b border-[#e8e7df] px-6 py-5 md:px-12">
        <Link href="/" className="font-serif text-3xl tracking-[0.2em]">
          VERDÉ
        </Link>
        <Link href="/shop" className="text-sm text-[#788276]">
          Continue shopping
        </Link>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-12 md:px-12">
        <Link href="/shop" className="mb-8 flex items-center gap-2 text-sm text-[#788276]">
          <ArrowLeft size={16} /> Back to shop
        </Link>

        <h1 className="font-serif text-4xl">Your Shopping Bag</h1>
        <p className="mt-2 text-sm text-[#849181]">
          Thoughtful choices, ready for you.
        </p>

        {items.length === 0 ? (
          <div className="py-24 text-center">
            <ShoppingBag size={42} className="mx-auto text-[#849181]" />
            <h2 className="mt-6 font-serif text-2xl">Your bag is empty</h2>
            <p className="mt-3 text-sm text-[#849181]">
              Discover pieces made with a little more thought.
            </p>
            <Link
              href="/shop"
              className="mt-8 inline-block bg-[#536d55] px-8 py-4 text-xs tracking-widest text-white"
            >
              EXPLORE COLLECTION
            </Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              {items.map((item) => (
                <article
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex gap-5 border-b border-[#e8e7df] pb-6"
                >
                  <div className="relative h-36 w-28 shrink-0 bg-[#eeeee7]">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        unoptimized
                        sizes="112px"
                        className="object-cover"
                      />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col">
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-serif text-xl hover:text-[#788276]"
                    >
                      {item.name}
                    </Link>

                    <p className="mt-2 text-sm text-[#849181]">
                      Colour: {item.color}
                    </p>
                    <p className="mt-1 text-sm text-[#849181]">
                      Size: {item.size}
                    </p>

                    <p className="mt-3 font-medium">
                      {formatPrice(item.price)}
                    </p>

                    <div className="mt-4 flex items-center gap-4">
                      <div className="flex items-center border border-[#deded4]">
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.size,
                              item.color,
                              item.quantity - 1
                            )
                          }
                          disabled={item.quantity <= 1}
                          className="p-2 disabled:opacity-40"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>

                        <span className="min-w-8 text-center text-sm">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            updateQuantity(
                              item.productId,
                              item.size,
                              item.color,
                              item.quantity + 1
                            )
                          }
                          disabled={item.quantity >= item.stock}
                          className="p-2 disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        onClick={() =>
                          removeItem(item.productId, item.size, item.color)
                        }
                        className="flex items-center gap-1 text-xs text-[#9b7770] hover:text-red-700"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="h-fit border border-[#e8e7df] p-6">
              <h2 className="font-serif text-2xl">Order Summary</h2>

              <div className="mt-7 flex justify-between text-sm">
                <span className="text-[#788276]">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="mt-4 flex justify-between text-sm">
                <span className="text-[#788276]">Shipping</span>
                <span>Calculated at checkout</span>
              </div>

              <div className="my-6 border-t border-[#e8e7df]" />

              <div className="flex justify-between font-medium">
                <span>Total</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <Link
                href="/checkout"
                className="mt-8 block w-full bg-[#536d55] px-5 py-4 text-center text-xs tracking-widest text-white transition hover:bg-[#3f5842]"
                >
                PROCEED TO CHECKOUT
                </Link>

              <p className="mt-4 text-center text-xs text-[#9a9a90]">
                Secure checkout coming soon.
              </p>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}
