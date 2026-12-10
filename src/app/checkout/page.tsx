
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ShoppingBag, Leaf, CreditCard, Wallet } from "lucide-react";
import { useCartStore } from "@/store/cart-store";

type PaymentMethod = "DEMO_UPI" | "DEMO_CARD" | "CASH_ON_DELIVERY";

export default function CheckoutPage() {
  const router = useRouter();

  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("DEMO_UPI");

  const [form, setForm] = useState({
    customerName: "",
    email: "",
    phone: "",
    address: "",
    apartment: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    useCartStore.persist.rehydrate();
  }, []);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const shippingCharge = subtotal >= 2500 ? 0 : 99;
  const total = subtotal + shippingCharge;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCheckout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Your shopping bag is empty.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          paymentMethod,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            size: item.size,
            color: item.color,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to place your order.");
      }

      clearCart();

      router.push(`/order-success/${data.orderNumber}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <main className="min-h-screen bg-[#faf9f6] text-[#263b2d]">
        <header className="border-b border-[#e8e7df] px-6 py-5 md:px-12">
          <Link href="/" className="font-serif text-3xl tracking-[0.2em]">
            VERDÉ
          </Link>
        </header>

        <div className="mx-auto max-w-xl px-6 py-24 text-center">
          <ShoppingBag size={42} className="mx-auto text-[#849181]" />
          <h1 className="mt-6 font-serif text-3xl">
            Your shopping bag is empty
          </h1>
          <p className="mt-3 text-sm text-[#849181]">
            Add something thoughtful to your bag before checking out.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-block bg-[#536d55] px-8 py-4 text-xs tracking-widest text-white"
          >
            EXPLORE COLLECTION
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#263b2d]">
      <header className="flex items-center justify-between border-b border-[#e8e7df] px-6 py-5 md:px-12">
        <Link href="/" className="font-serif text-3xl tracking-[0.2em]">
          VERDÉ
        </Link>
        <Link
          href="/cart"
          className="flex items-center gap-2 text-sm text-[#788276]"
        >
          <ArrowLeft size={16} />
          Back to bag
        </Link>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-12 md:px-12">
        <div className="mb-10">
          <p className="text-xs tracking-[0.3em] text-[#849181]">
            ALMOST YOURS
          </p>
          <h1 className="mt-3 font-serif text-4xl md:text-5xl">
            Checkout
          </h1>
          <p className="mt-3 text-sm text-[#849181]">
            A few details and your thoughtful finds will be on their way.
          </p>
        </div>

        <form
          onSubmit={handleCheckout}
          className="grid gap-12 lg:grid-cols-[1fr_380px]"
        >
          <div className="space-y-10">
            {/* Delivery information */}
            <section>
              <h2 className="font-serif text-2xl">
                01. Delivery information
              </h2>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {[
                  { name: "customerName", label: "Full name", required: true },
                  { name: "email", label: "Email address", required: true },
                  { name: "phone", label: "Phone number", required: true },
                  { name: "postalCode", label: "PIN code", required: true },
                  { name: "address", label: "House no. and street address", required: true },
                  { name: "apartment", label: "Apartment / Landmark (optional)", required: false },
                  { name: "city", label: "City", required: true },
                  { name: "state", label: "State", required: true },
                ].map((field) => (
                  <div
                    key={field.name}
                    className={
                      field.name === "address" || field.name === "apartment"
                        ? "sm:col-span-2"
                        : ""
                    }
                  >
                    <label
                      htmlFor={field.name}
                      className="mb-2 block text-xs font-semibold tracking-wider"
                    >
                      {field.label.toUpperCase()}
                    </label>

                    <input
                      id={field.name}
                      name={field.name}
                      type={
                        field.name === "email"
                          ? "email"
                          : field.name === "phone" || field.name === "postalCode"
                            ? "tel"
                            : "text"
                      }
                      value={form[field.name as keyof typeof form]}
                      onChange={handleChange}
                      required={field.required}
                      maxLength={
                        field.name === "phone" ? 10 :
                        field.name === "postalCode" ? 6 : 120
                      }
                      className="w-full border border-[#deded4] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#536d55]"
                    />
                  </div>
                ))}
              </div>
            </section>

            <div className="border-t border-[#e8e7df]" />

            {/* Payment method */}
            <section>
              <h2 className="font-serif text-2xl">
                02. Payment method
              </h2>

              <p className="mt-2 text-sm text-[#849181]">
                Choose how you would like to complete your demo order.
              </p>

              <div className="mt-6 space-y-4">
                <label className={`flex cursor-pointer items-start gap-4 border p-5 transition ${
                  paymentMethod === "DEMO_UPI"
                    ? "border-[#536d55] bg-[#f0f3ec]"
                    : "border-[#deded4] bg-white"
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    value="DEMO_UPI"
                    checked={paymentMethod === "DEMO_UPI"}
                    onChange={() => setPaymentMethod("DEMO_UPI")}
                    className="mt-1 accent-[#536d55]"
                  />
                  <Wallet size={22} className="text-[#536d55]" />
                  <div>
                    <p className="text-sm font-semibold">UPI Payment</p>
                    <p className="mt-1 text-xs text-[#849181]">
                      Simulated UPI payment for demonstration.
                    </p>
                    <span className="mt-2 inline-block text-[10px] tracking-widest text-[#536d55]">
                      DEMO PAYMENT
                    </span>
                  </div>
                </label>

                <label className={`flex cursor-pointer items-start gap-4 border p-5 transition ${
                  paymentMethod === "DEMO_CARD"
                    ? "border-[#536d55] bg-[#f0f3ec]"
                    : "border-[#deded4] bg-white"
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    value="DEMO_CARD"
                    checked={paymentMethod === "DEMO_CARD"}
                    onChange={() => setPaymentMethod("DEMO_CARD")}
                    className="mt-1 accent-[#536d55]"
                  />
                  <CreditCard size={22} className="text-[#536d55]" />
                  <div>
                    <p className="text-sm font-semibold">Credit / Debit Card</p>
                    <p className="mt-1 text-xs text-[#849181]">
                      Simulated card payment. No card details are collected.
                    </p>
                    <span className="mt-2 inline-block text-[10px] tracking-widest text-[#536d55]">
                      DEMO PAYMENT
                    </span>
                  </div>
                </label>

                <label className={`flex cursor-pointer items-start gap-4 border p-5 transition ${
                  paymentMethod === "CASH_ON_DELIVERY"
                    ? "border-[#536d55] bg-[#f0f3ec]"
                    : "border-[#deded4] bg-white"
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    value="CASH_ON_DELIVERY"
                    checked={paymentMethod === "CASH_ON_DELIVERY"}
                    onChange={() => setPaymentMethod("CASH_ON_DELIVERY")}
                    className="mt-1 accent-[#536d55]"
                  />
                  <ShoppingBag size={22} className="text-[#536d55]" />
                  <div>
                    <p className="text-sm font-semibold">Cash on Delivery</p>
                    <p className="mt-1 text-xs text-[#849181]">
                      Place the order and pay when it is delivered.
                    </p>
                  </div>
                </label>
              </div>
            </section>

            {error && (
              <p role="alert" className="border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#536d55] px-6 py-5 text-xs tracking-[0.2em] text-white transition hover:bg-[#3f5842] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "PROCESSING YOUR ORDER..."
                : paymentMethod === "CASH_ON_DELIVERY"
                  ? "PLACE ORDER"
                  : "PAY & PLACE DEMO ORDER"}
            </button>

            <p className="text-center text-xs leading-6 text-[#9a9a90]">
              Online payments on this website are simulated for demonstration
              purposes only. No real payment will be made.
            </p>
          </div>

          {/* Order summary */}
          <aside className="h-fit border border-[#e8e7df] bg-white p-6">
            <h2 className="font-serif text-2xl">Order summary</h2>

            <div className="mt-6 space-y-5">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex gap-4"
                >
                  <div className="relative h-20 w-16 shrink-0 bg-[#eeeee7]">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-base">{item.name}</p>
                    <p className="mt-1 text-xs text-[#849181]">
                      {item.color} / {item.size}
                    </p>
                    <p className="mt-1 text-xs text-[#849181]">
                      Qty: {item.quantity}
                    </p>
                  </div>

                  <p className="text-sm font-medium">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="my-6 border-t border-[#e8e7df]" />

            <div className="flex justify-between text-sm">
              <span className="text-[#788276]">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <div className="mt-4 flex justify-between text-sm">
              <span className="text-[#788276]">Shipping</span>
              <span>
                {shippingCharge === 0 ? "FREE" : formatPrice(shippingCharge)}
              </span>
            </div>

            <p className="mt-2 text-xs text-[#9a9a90]">
              Free shipping on orders of ₹2,500 or more.
            </p>

            <div className="my-6 border-t border-[#e8e7df]" />

            <div className="flex justify-between text-base font-semibold">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs text-[#849181]">
              <Leaf size={16} />
              Thoughtful fashion, delivered.
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}
