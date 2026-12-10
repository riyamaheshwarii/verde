
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Leaf,
} from "lucide-react";
import { useCartStore } from "@/store/cart-store";

type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  brand: string;
  price: number;
  compareAtPrice: number | null;
  materials: string[];
  colors: string[];
  sizes: string[];
  images: string[];
  sustainabilityScore: number;
  stock: number;
};

export default function ProductDetailClient({
  product,
}: {
  product: Product;
}) {
  // Get the Zustand action INSIDE the component.
  const addItem = useCartStore((state) => state.addItem);

  const [selectedColor, setSelectedColor] = useState(
    product.colors[0] || ""
  );

  const [selectedSize, setSelectedSize] = useState(
    product.sizes[0] || ""
  );

  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [message, setMessage] = useState("");

  // Restore the cart from browser local storage.
  useEffect(() => {
    useCartStore.persist.rehydrate();
  }, []);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  const handleAddToCart = () => {
    if (!selectedColor || !selectedSize) {
      setMessage("Please select a colour and size.");
      return;
    }

    if (product.stock < 1) {
      setMessage("Sorry, this product is out of stock.");
      return;
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0] || "",
      size: selectedSize,
      color: selectedColor,
      quantity,
      stock: product.stock,
    });

    setMessage("Added to your cart successfully!");
  };

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#263b2d]">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[#e8e7df] px-6 py-5 md:px-12">
        <Link href="/" className="font-serif text-3xl tracking-[0.2em]">
          VERDÉ
        </Link>

        <div className="flex items-center gap-5">
          <Link
            href="/cart"
            className="flex items-center gap-2 text-sm text-[#788276] hover:text-[#263b2d]"
          >
            <ShoppingBag size={17} />
            Shopping Bag
          </Link>

          <Link
            href="/shop"
            className="hidden items-center gap-2 text-sm text-[#788276] hover:text-[#263b2d] sm:flex"
          >
            <ArrowLeft size={16} />
            Back to shop
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-10 md:grid-cols-2 md:px-12 md:py-16">
        {/* Product images */}
        <div>
          <div className="relative aspect-[4/5] overflow-hidden bg-[#eeeee7]">
            {product.images[activeImage] ? (
              <Image
                src={product.images[activeImage]}
                alt={product.name}
                fill
                priority
                unoptimized
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[#849181]">
                Product image coming soon
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.images.map((image, index) => (
                <button
                  key={image + index}
                  onClick={() => setActiveImage(index)}
                  aria-label={`View product image ${index + 1}`}
                  className={`relative h-20 w-16 overflow-hidden border-2 ${
                    activeImage === index
                      ? "border-[#536d55]"
                      : "border-transparent"
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${product.name} view ${index + 1}`}
                    fill
                    unoptimized
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product information */}
        <div className="flex flex-col justify-center">
          <p className="text-xs tracking-[0.3em] text-[#849181]">
            {product.category.toUpperCase()}
          </p>

          <h1 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">
            {product.name}
          </h1>

          <p className="mt-3 text-sm text-[#849181]">
            {product.brand}
          </p>

          {/* Price */}
          <div className="mt-7 flex items-center gap-4">
            <span className="text-2xl font-medium">
              {formatPrice(product.price)}
            </span>

            {product.compareAtPrice &&
              product.compareAtPrice > product.price && (
                <span className="text-lg text-[#9a9a90] line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
          </div>

          <p className="mt-7 max-w-lg text-sm leading-8 text-[#788276]">
            {product.description}
          </p>

          <div className="my-8 border-t border-[#deded4]" />

          {/* Colour selection */}
          <div>
            <div className="mb-4 flex justify-between">
              <label className="text-xs font-semibold tracking-widest">
                SELECT COLOUR
              </label>

              <span className="text-sm text-[#788276]">
                {selectedColor}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              {product.colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  aria-pressed={selectedColor === color}
                  className={`border px-4 py-2 text-sm transition ${
                    selectedColor === color
                      ? "border-[#536d55] bg-[#536d55] text-white"
                      : "border-[#deded4] hover:border-[#536d55]"
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Size selection */}
          <div className="mt-8">
            <label className="mb-4 block text-xs font-semibold tracking-widest">
              SELECT SIZE
            </label>

            <div className="flex flex-wrap gap-3">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  aria-pressed={selectedSize === size}
                  className={`min-w-12 border px-4 py-3 text-sm transition ${
                    selectedSize === size
                      ? "border-[#536d55] bg-[#536d55] text-white"
                      : "border-[#deded4] hover:border-[#536d55]"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mt-8">
            <label className="mb-4 block text-xs font-semibold tracking-widest">
              QUANTITY
            </label>

            <div className="flex w-fit items-center border border-[#deded4]">
              <button
                onClick={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
                disabled={quantity <= 1}
                className="p-3 disabled:opacity-40"
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>

              <span className="min-w-10 text-center text-sm">
                {quantity}
              </span>

              <button
                onClick={() =>
                  setQuantity((current) =>
                    Math.min(product.stock, current + 1)
                  )
                }
                disabled={quantity >= product.stock}
                className="p-3 disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>

            <p className="mt-2 text-xs text-[#849181]">
              {product.stock} items available
            </p>
          </div>

          {/* Add to cart */}
          <button
            onClick={handleAddToCart}
            disabled={
              !selectedSize ||
              !selectedColor ||
              product.stock < 1
            }
            className="mt-8 flex w-full items-center justify-center gap-3 bg-[#536d55] px-6 py-4 text-xs tracking-[0.2em] text-white transition hover:bg-[#3f5842] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag size={17} />
            ADD TO CART
          </button>

          {message && (
            <p
              role="status"
              className="mt-4 border border-[#d8dfd3] bg-[#f0f3ec] p-4 text-sm leading-6 text-[#536d55]"
            >
              {message}
            </p>
          )}

          {/* Sustainability information */}
          <div className="mt-8 border border-[#deded4] p-5">
            <div className="flex items-center gap-3">
              <Leaf size={20} className="text-[#536d55]" />

              <h2 className="font-serif text-xl">
                Conscious choice
              </h2>
            </div>

            <div className="mt-5 flex justify-between text-sm">
              <span className="text-[#788276]">
                Sustainability score
              </span>

              <strong className="text-[#536d55]">
                {product.sustainabilityScore}/100
              </strong>
            </div>

            <div className="mt-3 h-2 overflow-hidden bg-[#e5e7df]">
              <div
                className="h-full bg-[#789477]"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(0, product.sustainabilityScore)
                  )}%`,
                }}
              />
            </div>

            <p className="mt-4 text-xs leading-6 text-[#849181]">
              Materials: {product.materials.join(", ")}
            </p>

            <p className="mt-2 text-xs text-[#9a9a90]">
              Demonstration score; not an independently verified certification.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
