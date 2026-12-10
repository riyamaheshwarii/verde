
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Save, Sparkles } from "lucide-react";

const styles = [
  "Minimalist",
  "Casual",
  "Streetwear",
  "Old Money",
  "Bohemian",
  "Chic",
  "Formal",
  "Sporty",
];

const colors = [
  "Black", "White", "Beige", "Brown",
  "Sage", "Blue", "Pink", "Grey",
];

const categories = [
  "Tops", "Bottoms", "Dresses",
  "Co-ords", "Accessories",
];

export default function ProfilePage() {
  const [guestId, setGuestId] = useState("");
  const [style, setStyle] = useState("Minimalist");
  const [selectedColors, setSelectedColors] = useState<string[]>(["Black", "White"]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["Tops"]);
  const [budgetMin, setBudgetMin] = useState("500");
  const [budgetMax, setBudgetMax] = useState("3000");
  const [sustainable, setSustainable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let id = localStorage.getItem("verde_guest_id");

    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("verde_guest_id", id);
    }

    setGuestId(id);

    async function loadProfile() {
      try {
        const response = await fetch(
          `/api/profile?guestId=${encodeURIComponent(id!)}`
        );
        const data = await response.json();

        if (data.profile) {
          const p = data.profile;
          setStyle(p.stylePreferences || "Minimalist");
          setSelectedColors(p.preferredColors || []);
          setSelectedCategories(p.preferredCategories || []);
          setBudgetMin(String(p.budgetMin ?? 500));
          setBudgetMax(String(p.budgetMax ?? 3000));
          setSustainable(Boolean(p.sustainabilityPriority));
        }
      } catch {
        setMessage("Couldn't load your saved preferences.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  function toggleItem(
    item: string,
    selected: string[],
    setter: (items: string[]) => void
  ) {
    setter(
      selected.includes(item)
        ? selected.filter((value) => value !== item)
        : [...selected, item]
    );
  }

  async function saveProfile() {
    if (!guestId) return;

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestId,
          stylePreferences: style,
          preferredColors: selectedColors,
          preferredCategories: selectedCategories,
          budgetMin: Number(budgetMin),
          budgetMax: Number(budgetMax),
          sustainabilityPriority: sustainable,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save preferences.");
      }

      setMessage("Your style profile has been saved!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <main className="site-container" style={{ padding: "100px 0" }}>Loading your style profile...</main>;
  }

  const chipStyle = (active: boolean) => ({
    padding: "11px 18px",
    border: `1px solid ${active ? "#75836b" : "#e8e6dc"}`,
    background: active ? "#75836b" : "transparent",
    color: active ? "white" : "#252b23",
    borderRadius: "30px",
    cursor: "pointer",
    fontSize: "14px",
  } as const);

  return (
    <main className="site-container" style={{ paddingTop: 35, paddingBottom: 90, maxWidth: 850 }}>
      <Link href="/" style={{ display: "inline-flex", gap: 8, alignItems: "center", color: "inherit", textDecoration: "none" }}>
        <ArrowLeft size={17} /> Back to VERDÉ
      </Link>

      <div style={{ marginTop: 45, marginBottom: 35 }}>
        <span style={{ color: "#75836b", letterSpacing: 3, fontSize: 12 }}>
          YOUR PERSONAL SPACE
        </span>
        <h1 style={{ fontSize: "clamp(36px, 6vw, 56px)", fontFamily: "Georgia, serif", fontWeight: 400, margin: "14px 0" }}>
          Your Style Profile
        </h1>
        <p style={{ color: "#77796f", lineHeight: 1.8 }}>
          Tell us what you love. VERDÉ will use your preferences to personalise your fashion recommendations.
        </p>
      </div>

      <section style={{ borderTop: "1px solid #e8e6dc", paddingTop: 28 }}>
        <h2 style={{ fontFamily: "Georgia, serif", fontSize: 25, fontWeight: 400 }}>01. Your aesthetic</h2>
        <p style={{ color: "#77796f", marginBottom: 20 }}>Choose the style that best describes you.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {styles.map((item) => (
            <button key={item} type="button" style={chipStyle(style === item)} onClick={() => setStyle(item)}>
              {item}
            </button>
          ))}
        </div>
      </section>

      <section style={{ borderTop: "1px solid #e8e6dc", marginTop: 35, paddingTop: 28 }}>
        <h2 style={{ fontFamily: "Georgia, serif", fontSize: 25, fontWeight: 400 }}>02. Favourite colours</h2>
        <p style={{ color: "#77796f", marginBottom: 20 }}>Select as many as you like.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {colors.map((item) => (
            <button key={item} type="button" style={chipStyle(selectedColors.includes(item))} onClick={() => toggleItem(item, selectedColors, setSelectedColors)}>
              {item}
            </button>
          ))}
        </div>
      </section>

      <section style={{ borderTop: "1px solid #e8e6dc", marginTop: 35, paddingTop: 28 }}>
        <h2 style={{ fontFamily: "Georgia, serif", fontSize: 25, fontWeight: 400 }}>03. What do you shop for?</h2>
        <p style={{ color: "#77796f", marginBottom: 20 }}>Choose your favourite categories.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {categories.map((item) => (
            <button key={item} type="button" style={chipStyle(selectedCategories.includes(item))} onClick={() => toggleItem(item, selectedCategories, setSelectedCategories)}>
              {item}
            </button>
          ))}
        </div>
      </section>

      <section style={{ borderTop: "1px solid #e8e6dc", marginTop: 35, paddingTop: 28 }}>
        <h2 style={{ fontFamily: "Georgia, serif", fontSize: 25, fontWeight: 400 }}>04. Your shopping budget</h2>
        <p style={{ color: "#77796f", marginBottom: 20 }}>Set your preferred price range in INR.</p>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap" }}>
          <label style={{ flex: 1, minWidth: 140 }}>
            <span style={{ display: "block", marginBottom: 8, fontSize: 13 }}>Minimum (₹)</span>
            <input type="number" min="0" value={budgetMin} onChange={(e) => setBudgetMin(e.target.value)} style={{ width: "100%", padding: 14, border: "1px solid #e8e6dc", background: "transparent" }} />
          </label>
          <label style={{ flex: 1, minWidth: 140 }}>
            <span style={{ display: "block", marginBottom: 8, fontSize: 13 }}>Maximum (₹)</span>
            <input type="number" min="0" value={budgetMax} onChange={(e) => setBudgetMax(e.target.value)} style={{ width: "100%", padding: 14, border: "1px solid #e8e6dc", background: "transparent" }} />
          </label>
        </div>
      </section>

      <section style={{ borderTop: "1px solid #e8e6dc", marginTop: 35, paddingTop: 28 }}>
        <label style={{ display: "flex", gap: 13, alignItems: "center", cursor: "pointer" }}>
          <input type="checkbox" checked={sustainable} onChange={(e) => setSustainable(e.target.checked)} style={{ width: 18, height: 18, accentColor: "#75836b" }} />
          <span>
            <strong style={{ display: "block", fontWeight: 500 }}>Prioritise sustainable fashion</strong>
            <span style={{ display: "block", color: "#77796f", fontSize: 13, marginTop: 5 }}>Prioritise products with higher sustainability scores.</span>
          </span>
        </label>
      </section>

      <div style={{ marginTop: 38 }}>
        <button onClick={saveProfile} disabled={saving} style={{ background: "#252b23", color: "white", border: 0, padding: "15px 25px", display: "inline-flex", gap: 10, alignItems: "center", cursor: "pointer", opacity: saving ? 0.6 : 1 }}>
          <Save size={17} /> {saving ? "Saving..." : "Save my preferences"}
        </button>

        {message && (
          <p style={{ marginTop: 16, color: message.includes("saved") ? "#526b49" : "#b54747", display: "flex", alignItems: "center", gap: 8 }}>
            {message.includes("saved") && <Check size={17} />}
            {message}
          </p>
        )}
      </div>

      <div style={{ background: "#efefe7", padding: 22, marginTop: 45, display: "flex", gap: 14, alignItems: "center" }}>
        <Sparkles color="#75836b" />
        <p style={{ margin: 0, color: "#555b50", lineHeight: 1.6, fontSize: 14 }}>
          Your preferences will help VERDÉ's AI stylist suggest outfits that match your taste and budget.
        </p>
      </div>
    </main>
  );
}
