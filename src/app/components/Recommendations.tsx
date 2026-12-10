
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  image: string | null;
  sustainabilityScore: number;
  reason: string;
};

export default function Recommendations() {
  const [products, setProducts] = useState<Product[]>([]);
  const [personalized, setPersonalized] = useState(false);

  useEffect(() => {
    const guestId = localStorage.getItem("verde_guest_id");
    if (!guestId) return;

    fetch(`/api/recommendations?guestId=${encodeURIComponent(guestId)}`)
      .then((response) => {
        if (!response.ok) throw new Error("Could not load recommendations");
        return response.json();
      })
      .then((data) => {
        setProducts(data.recommendations || []);
        setPersonalized(data.personalized);
      })
      .catch((error) => console.error(error));
  }, []);

  if (!products.length) return null;

  return (
    <section className="section site-container">
      <div className="section-heading">
        <span className="eyebrow">
          <Sparkles size={14} style={{ display: "inline", verticalAlign: "middle" }} />
          {" "}CURATED FOR YOU
        </span>
        <h2>{personalized ? "Picked for your style." : "A little VERDÉ inspiration."}</h2>
        <p>Thoughtful pieces selected from our collection.</p>
      </div>

      <div className="product-grid">
        {products.map((product) => (
          <Link
            href={`/products/${product.slug}`}
            className="product-card"
            key={product.id}
          >
            <div className="product-image">
              <img
                src={product.image || "https://placehold.co/600x800?text=VERDE"}
                alt={product.name}
              />
            </div>
            <div className="product-info">
              <h3>{product.name}</h3>
              <p>{product.category}</p>
              <span className="product-price">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              <p>{product.reason}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
