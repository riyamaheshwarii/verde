
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Shirt,
  RefreshCw,
  ShoppingBag,
  Leaf,
} from "lucide-react";

type OutfitItem = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  image: string | null;
  role: string;
  reason: string;
};

type Outfit = {
  outfitName: string;
  intro: string;
  items: OutfitItem[];
  total: number;
  stylingTip: string;
};

const occasions = [
  "College",
  "Casual day out",
  "Date night",
  "Office",
  "Party",
  "Brunch",
  "Travel",
  "Festive occasion",
];

const aesthetics = [
  "Minimalist",
  "Casual chic",
  "Old Money",
  "Streetwear",
  "Bohemian",
  "Elegant",
  "Contemporary",
];

export default function OutfitBuilderPage() {
  const [occasion, setOccasion] = useState("College");
  const [aesthetic, setAesthetic] = useState("Minimalist");
  const [budget, setBudget] = useState("3000");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [outfit, setOutfit] = useState<Outfit | null>(null);

  async function generateOutfit() {
    setLoading(true);
    setError("");
    setOutfit(null);

    try {
      const guestId = localStorage.getItem("verde_guest_id") || "";

      const response = await fetch("/api/ai/outfit-builder", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          occasion,
          aesthetic,
          budget: Number(budget),
          guestId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to generate outfit.");
      }

      setOutfit(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        background: "#f8f7f2",
        minHeight: "100vh",
        color: "#252b23",
      }}
    >
      <div
        style={{
          maxWidth: 1150,
          margin: "auto",
          padding: "30px 24px 90px",
        }}
      >
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 9,
            color: "#555b50",
            textDecoration: "none",
            fontSize: 14,
          }}
        >
          <ArrowLeft size={17} />
          Back to VERDÉ
        </Link>

        <header
          style={{
            textAlign: "center",
            maxWidth: 700,
            margin: "65px auto 45px",
          }}
        >
          <span
            style={{
              color: "#75836b",
              letterSpacing: 3,
              fontSize: 12,
            }}
          >
            YOUR PERSONAL AI STYLIST
          </span>

          <h1
            style={{
              fontFamily: "Georgia, serif",
              fontWeight: 400,
              fontSize: "clamp(38px, 6vw, 65px)",
              margin: "16px 0",
            }}
          >
            The Outfit Builder.
          </h1>

          <p
            style={{
              color: "#77796f",
              lineHeight: 1.8,
              fontSize: 15,
            }}
          >
            Tell us where you're headed, share your aesthetic
            and budget. Let VERDÉ curate a look just for you.
          </p>
        </header>

        <section
          style={{
            maxWidth: 750,
            margin: "auto",
            background: "#fff",
            padding: "clamp(22px, 5vw, 42px)",
            border: "1px solid #e8e6dc",
          }}
        >
          <div style={{ marginBottom: 30 }}>
            <label
              style={{
                display: "block",
                fontFamily: "Georgia, serif",
                fontSize: 23,
                marginBottom: 15,
              }}
            >
              01. Where are you going?
            </label>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                gap: 10,
              }}
            >
              {occasions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setOccasion(item)}
                  style={{
                    padding: "13px 10px",
                    border: `1px solid ${
                      occasion === item ? "#75836b" : "#e8e6dc"
                    }`,
                    background: occasion === item ? "#75836b" : "#fff",
                    color: occasion === item ? "#fff" : "#252b23",
                    cursor: "pointer",
                    fontSize: 13,
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 30 }}>
            <label
              style={{
                display: "block",
                fontFamily: "Georgia, serif",
                fontSize: 23,
                marginBottom: 15,
              }}
            >
              02. Choose your aesthetic.
            </label>

            <select
              value={aesthetic}
              onChange={(e) => setAesthetic(e.target.value)}
              style={{
                width: "100%",
                padding: 15,
                border: "1px solid #e8e6dc",
                background: "#fff",
                color: "#252b23",
                fontSize: 14,
              }}
            >
              {aesthetics.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: 35 }}>
            <label
              style={{
                display: "block",
                fontFamily: "Georgia, serif",
                fontSize: 23,
                marginBottom: 15,
              }}
            >
              03. What's your budget?
            </label>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                border: "1px solid #e8e6dc",
                padding: "0 15px",
                maxWidth: 300,
              }}
            >
              <span style={{ color: "#75836b", fontSize: 18 }}>₹</span>
              <input
                type="number"
                min="1"
                max="1000000"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                style={{
                  width: "100%",
                  border: 0,
                  outline: "none",
                  padding: 15,
                  fontSize: 16,
                  background: "transparent",
                  color: "#252b23",
                }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={generateOutfit}
            disabled={loading || !budget || Number(budget) <= 0}
            style={{
              width: "100%",
              padding: 17,
              background: "#252b23",
              color: "#fff",
              border: 0,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 12,
              cursor: loading ? "wait" : "pointer",
              opacity: loading ? 0.65 : 1,
              fontSize: 14,
              letterSpacing: 1,
            }}
          >
            {loading ? (
              <>
                <RefreshCw size={17} />
                CURATING YOUR OUTFIT...
              </>
            ) : (
              <>
                <Sparkles size={17} />
                GENERATE MY OUTFIT
                <ArrowRight size={17} />
              </>
            )}
          </button>

          {error && (
            <p
              style={{
                color: "#b54747",
                marginTop: 18,
                fontSize: 14,
              }}
            >
              {error}
            </p>
          )}
        </section>

        {outfit && (
          <section style={{ marginTop: 65 }}>
            <div style={{ textAlign: "center", marginBottom: 35 }}>
              <span
                style={{
                  color: "#75836b",
                  letterSpacing: 3,
                  fontSize: 12,
                }}
              >
                <Sparkles size={14} style={{ display: "inline", verticalAlign: "middle" }} /> YOUR CURATED LOOK
              </span>

              <h2
                style={{
                  fontFamily: "Georgia, serif",
                  fontSize: "clamp(30px, 5vw, 44px)",
                  fontWeight: 400,
                  margin: "15px 0",
                }}
              >
                {outfit.outfitName}
              </h2>

              <p style={{ color: "#77796f", lineHeight: 1.8 }}>
                {outfit.intro}
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 22,
              }}
            >
              {outfit.items.map((item) => (
                <article key={item.id}>
                  <Link
                    href={`/products/${item.slug}`}
                    style={{
                      color: "inherit",
                      textDecoration: "none",
                    }}
                  >
                    <div
                      style={{
                        aspectRatio: "3 / 4",
                        background: "#eeede6",
                        overflow: "hidden",
                      }}
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            height: "100%",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Shirt size={40} color="#75836b" />
                        </div>
                      )}
                    </div>

                    <p
                      style={{
                        color: "#75836b",
                        fontSize: 11,
                        letterSpacing: 1,
                        marginTop: 15,
                      }}
                    >
                      {item.role.toUpperCase()}
                    </p>

                    <h3
                      style={{
                        fontFamily: "Georgia, serif",
                        fontWeight: 400,
                        fontSize: 20,
                        margin: "7px 0",
                      }}
                    >
                      {item.name}
                    </h3>

                    <p style={{ fontSize: 14, color: "#77796f" }}>
                      {item.category}
                    </p>

                    <p style={{ fontWeight: 600 }}>
                      ₹{item.price.toLocaleString("en-IN")}
                    </p>
                  </Link>

                  <p
                    style={{
                      color: "#77796f",
                      fontSize: 13,
                      lineHeight: 1.7,
                    }}
                  >
                    {item.reason}
                  </p>
                </article>
              ))}
            </div>

            <div
              style={{
                marginTop: 35,
                padding: 28,
                background: "#eeede6",
                display: "grid",
                gap: 15,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 12,
                }}
              >
                <span>Complete outfit total</span>
                <strong style={{ fontSize: 21 }}>
                  ₹{outfit.total.toLocaleString("en-IN")}
                </strong>
              </div>

              <div style={{ height: 1, background: "#d9d8ce" }} />

              <div style={{ display: "flex", gap: 10 }}>
                <Leaf size={18} color="#75836b" />
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7 }}>
                  <strong>Stylist's tip:</strong> {outfit.stylingTip}
                </p>
              </div>

              <Link
                href="/shop"
                style={{
                  display: "inline-flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 10,
                  background: "#252b23",
                  color: "#fff",
                  padding: 15,
                  textDecoration: "none",
                  fontSize: 13,
                  letterSpacing: 1,
                }}
              >
                <ShoppingBag size={17} />
                EXPLORE THE COLLECTION
              </Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
