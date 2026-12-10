
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Search,
  ShoppingBag,
  Leaf,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Recommendations from "./components/Recommendations";

export const instant = false;

const categories = [
  {
    name: "Everyday Wear",
    subtitle: "EFFORTLESS ESSENTIALS",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900&q=85",
  },
  {
    name: "Contemporary",
    subtitle: "MODERN SILHOUETTES",
    image:
      "https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?w=900&q=85",
  },
  {
    name: "Accessories",
    subtitle: "THE FINISHING TOUCH",
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=900&q=85",
  },
];

export default async function Home() {
  // Fetch products directly from the Supabase database
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      stock: {
        gt: 0,
      },
    },
    orderBy: [
      {
        isFeatured: "desc",
      },
      {
        createdAt: "desc",
      },
    ],
    take: 8,
  });

  return (
    <main>
      {/* Announcement bar */}
      <div className="announcement">
        Thoughtfully made. Beautifully worn. &nbsp; | &nbsp;
        Conscious fashion, always.
      </div>

      {/* Navigation */}
      <header className="navbar site-container">
        <a href="/" className="brand">
          VERDÉ
        </a>

        <nav className="nav-links">
          <a href="#shop">SHOP</a>
          <a href="#collections">COLLECTIONS</a>
          <a href="#sustainability">OUR PHILOSOPHY</a>
          <a href="#footer">ABOUT</a>
          <Link href="/profile">MY STYLE</Link>
          <Link href="/outfit-builder">AI OUTFIT BUILDER</Link>
        </nav>

        <div className="nav-actions">
          <a href="#shop" aria-label="Search products">
            <Search size={18} strokeWidth={1.5} />
          </a>

          <a href="#shop" aria-label="Wishlist">
            <Heart size={18} strokeWidth={1.5} />
          </a>

          <a href="#shop" aria-label="Shopping bag">
            <ShoppingBag size={18} strokeWidth={1.5} />
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            A MORE CONSCIOUS WARDROBE
          </span>

          <h1>
            Wear what
            <br />
            matters.
            <br />
            <em>Leave less.</em>
          </h1>

          <p className="hero-description">
            Discover thoughtfully curated fashion that feels good,
            looks beautiful, and leaves a lighter footprint on the
            planet.
          </p>

          <a href="#shop" className="primary-button">
            Explore the collection <ArrowRight size={15} />
          </a>
        </div>

        <div
          className="hero-image"
          role="img"
          aria-label="Fashion editorial"
        />
      </section>

      {/* Categories */}
      <section
        className="section site-container"
        id="collections"
      >
        <div className="section-heading">
          <span className="eyebrow">FIND YOUR STYLE</span>

          <h2>Considered collections.</h2>

          <p>
            Pieces designed to become a part of your everyday story.
          </p>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <a
              href="#shop"
              className="category-card"
              key={category.name}
            >
              <img
                src={category.image}
                alt={category.name}
              />

              <div className="category-label">
                <span>{category.name}</span>
                <small>{category.subtitle}</small>
              </div>
            </a>
          ))}
        </div>
      </section>


      {/* Featured products from database */}
      <section
        className="section site-container"
        id="shop"
      >
        <div className="section-heading">
          <span className="eyebrow">THE VERDÉ EDIT</span>

          <h2>Made to be worn, again and again.</h2>

          <p>
            Meet the pieces we're loving right now.
          </p>
        </div>

        {products.length > 0 ? (
          <div className="product-grid">
            {products.map((product) => (
              <Link
                href={`/products/${product.slug}`}
                className="product-card"
                key={product.id}
              >
                <div className="product-image">
                  <img
                    src={
                      product.images[0] ||
                      "https://placehold.co/600x800?text=VERDE"
                    }
                    alt={product.name}
                  />

                  {product.isFeatured && (
                    <span className="product-tag">
                      BESTSELLER
                    </span>
                  )}
                </div>

                <div className="product-info">
                  <h3>{product.name}</h3>

                  <p>{product.category}</p>

                  <span className="product-price">
                    ₹
                    {Number(product.price).toLocaleString("en-IN")}
                  </span>

                  <p>
                    Sustainability score:{" "}
                    {product.sustainabilityScore}/100
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p
            style={{
              textAlign: "center",
              padding: "30px",
            }}
          >
            No products are currently available.
          </p>
        )}
      </section>
      <Recommendations />

      {/* Sustainability */}
      <section
        className="sustainability"
        id="sustainability"
      >
        <Leaf size={28} strokeWidth={1.3} />

        <span className="eyebrow">
          FASHION WITH A PURPOSE
        </span>

        <h2>Look good. Feel good. Do better.</h2>

        <p>
          We believe great style should come with thoughtful choices.
          From carefully selected materials to more responsible
          production, every little step matters.
        </p>

        <a href="#footer" className="primary-button">
          Discover our philosophy <ArrowUpRight size={15} />
        </a>
      </section>

      {/* Newsletter */}
      <section className="newsletter">
        <span className="eyebrow">A LITTLE MORE VERDÉ</span>

        <h2>Good things, thoughtfully shared.</h2>

        <p>
          Be the first to discover new collections, conscious
          fashion stories, and little things worth knowing.
        </p>
      </section>

      {/* Footer */}
      <footer className="footer" id="footer">
        <div className="site-container">
          <div className="footer-main">
            <div>
              <div className="footer-brand">VERDÉ</div>

              <p>
                A thoughtful approach to fashion.
                <br />
                Designed for today, mindful of tomorrow.
              </p>
            </div>

            <div className="footer-links">
              <div>
                <h4>EXPLORE</h4>
                <a href="#shop">Shop all</a>
                <a href="#collections">Collections</a>
                <a href="#sustainability">
                  Our philosophy
                </a>
                <Link href="/profile">My Style Profile</Link>
              </div>

              <div>
                <h4>THE BRAND</h4>
                <a href="#footer">About us</a>
                <a href="#footer">Contact</a>
                <a href="#footer">Our impact</a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            © 2026 VERDÉ. THOUGHTFULLY MADE.
          </div>
        </div>
      </footer>
    </main>
  );
}
