
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";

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
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: Date;
};

type Props = {
  products: Product[];
};

export default function ShopClient({ products }: Props) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [color, setColor] = useState("All");
  const [size, setSize] = useState("All");
  const [maxPrice, setMaxPrice] = useState(5000);
  const [sort, setSort] = useState("featured");

  const categories = useMemo(
    () => ["All", ...new Set(products.map((p) => p.category))],
    [products]
  );

  const colors = useMemo(
    () => ["All", ...new Set(products.flatMap((p) => p.colors))],
    [products]
  );

  const sizes = useMemo(
    () => ["All", ...new Set(products.flatMap((p) => p.sizes))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.brand.toLowerCase().includes(search.toLowerCase()) ||
        product.category.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || product.category === category;

      const matchesColor =
        color === "All" || product.colors.includes(color);

      const matchesSize =
        size === "All" || product.sizes.includes(size);

      const matchesPrice = product.price <= maxPrice;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesColor &&
        matchesSize &&
        matchesPrice
      );
    });

    if (sort === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "newest") {
      result.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
    } else {
      result.sort(
        (a, b) => Number(b.isFeatured) - Number(a.isFeatured)
      );
    }

    return result;
  }, [products, search, category, color, size, maxPrice, sort]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setColor("All");
    setSize("All");
    setMaxPrice(5000);
    setSort("featured");
  };

  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#263b2d]">
      <header className="border-b border-[#e8e7df] px-6 py-5 md:px-12">
        <a
          href="/"
          className="font-serif text-3xl tracking-[0.2em]"
        >
          VERDÉ
        </a>

        <p className="mt-1 text-[10px] tracking-[0.3em] text-[#849181]">
          CONSCIOUSLY CURATED FASHION
        </p>
      </header>

      <section className="px-6 py-12 md:px-12 md:py-16">
        <p className="mb-3 text-xs tracking-[0.3em] text-[#849181]">
          THE VERDÉ COLLECTION
        </p>

        <h1 className="font-serif text-4xl md:text-6xl">
          Thoughtful pieces.
          <br />
          Timeless choices.
        </h1>

        <p className="mt-5 max-w-xl text-sm leading-7 text-[#788276]">
          Discover thoughtfully selected clothing and accessories
          designed to make conscious fashion a part of everyday life.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full border border-[#deded4] bg-white px-5 py-3 text-sm outline-none focus:border-[#536d55] sm:max-w-md"
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-[#deded4] bg-white px-4 py-3 text-sm outline-none"
          >
            <option value="featured">Featured</option>
            <option value="newest">Newest first</option>
            <option value="price-low">Price: Low to high</option>
            <option value="price-high">Price: High to low</option>
          </select>
        </div>
      </section>

      <section className="grid gap-10 px-6 pb-20 md:grid-cols-[220px_1fr] md:px-12">
        <aside className="h-fit border-t border-[#deded4] pt-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-serif text-2xl">Filters</h2>

            <button
              onClick={resetFilters}
              className="text-xs text-[#788276] underline"
            >
              Clear all
            </button>
          </div>

          <div className="mb-7">
            <label className="mb-3 block text-xs font-semibold tracking-widest">
              CATEGORY
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border border-[#deded4] bg-white p-3 text-sm"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-7">
            <label className="mb-3 block text-xs font-semibold tracking-widest">
              COLOUR
            </label>

            <select
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-full border border-[#deded4] bg-white p-3 text-sm"
            >
              {colors.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-7">
            <label className="mb-3 block text-xs font-semibold tracking-widest">
              SIZE
            </label>

            <select
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="w-full border border-[#deded4] bg-white p-3 text-sm"
            >
              {sizes.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-7">
            <div className="mb-3 flex justify-between">
              <label className="text-xs font-semibold tracking-widest">
                MAXIMUM PRICE
              </label>

              <span className="text-xs">
                {formatPrice(maxPrice)}
              </span>
            </div>

            <input
              type="range"
              min="500"
              max="5000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#536d55]"
            />

            <div className="mt-1 flex justify-between text-xs text-[#849181]">
              <span>₹500</span>
              <span>₹5,000</span>
            </div>
          </div>
        </aside>

        <div>
          <div className="mb-6 flex items-center justify-between border-b border-[#deded4] pb-4">
            <p className="text-sm text-[#788276]">
              Showing{" "}
              <strong className="text-[#263b2d]">
                {filteredProducts.length}
              </strong>{" "}
              of {products.length} products
            </p>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center">
              <h2 className="font-serif text-3xl">
                No pieces found
              </h2>

              <p className="mt-3 text-sm text-[#788276]">
                Try adjusting your search or filters.
              </p>

              <button
                onClick={resetFilters}
                className="mt-6 border border-[#536d55] px-6 py-3 text-xs tracking-widest"
              >
                RESET FILTERS
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                  <Link
                    href={`/products/${product.slug}`}
                    key={product.id}
                    className="group block"
                  >
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#eeeee7]">
                    {product.images[0] ? (
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-[#849181]">
                        Image coming soon
                      </div>
                    )}

                    {product.isFeatured && (
                      <span className="absolute left-3 top-3 bg-[#536d55] px-3 py-2 text-[9px] tracking-widest text-white">
                        FEATURED
                      </span>
                    )}
                  </div>

                  <div className="pt-4">
                    <p className="text-[10px] tracking-[0.2em] text-[#849181]">
                      {product.category.toUpperCase()}
                    </p>

                    <h3 className="mt-2 font-serif text-xl">
                      {product.name}
                    </h3>

                    <p className="mt-2 text-sm font-medium">
                      {formatPrice(product.price)}
                    </p>

                    <div className="mt-3 flex items-center justify-between border-t border-[#e5e5dc] pt-3">
                      <span className="text-xs text-[#788276]">
                        Sustainability score
                      </span>

                      <span className="text-xs font-semibold text-[#536d55]">
                        {product.sustainabilityScore}/100
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
