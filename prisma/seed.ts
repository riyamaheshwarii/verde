
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  {
    slug: "organic-cotton-oversized-shirt",
    name: "Organic Cotton Oversized Shirt",
    description:
      "A relaxed everyday shirt designed with a timeless silhouette. Made with organic cotton for comfortable everyday styling.",
    category: "Tops",
    brand: "VERDÉ Essentials",
    price: 1899,
    compareAtPrice: 2299,
    materials: ["Organic Cotton"],
    colors: ["Ivory", "Sage Green", "White"],
    sizes: ["XS", "S", "M", "L", "XL"],
    images: [
    "https://images.unsplash.com/photo-1604182440345-4a82e1c3876b?auto=format&fit=crop&w=900&q=85",
    ],
    sustainabilityScore: 90,
    stock: 45,
    isFeatured: true,
  },
  {
    slug: "linen-coord-set",
    name: "Relaxed Linen Co-ord Set",
    description:
      "A versatile matching set featuring a relaxed top and comfortable trousers. Perfect for effortless everyday dressing.",
    category: "Co-ords",
    brand: "VERDÉ Studio",
    price: 2499,
    compareAtPrice: 2999,
    materials: ["Linen", "Cotton"],
    colors: ["Beige", "Olive", "Cream"],
    sizes: ["S", "M", "L", "XL"],
    images: [
    "https://images.unsplash.com/photo-1765529374927-052599af9c82?auto=format&fit=crop&w=900&q=85",
    ],
    sustainabilityScore: 88,
    stock: 30,
    isFeatured: true,
  },
  {
    slug: "recycled-everyday-tote",
    name: "Recycled Everyday Tote",
    description:
      "A minimalist everyday tote designed to carry your essentials with ease.",
    category: "Accessories",
    brand: "VERDÉ Living",
    price: 999,
    compareAtPrice: null,
    materials: ["Recycled Fabric"],
    colors: ["Natural", "Black", "Olive"],
    sizes: ["One Size"],
    images: [
      "https://images.unsplash.com/photo-1572966059657-6e8910c8c3c0?auto=format&fit=crop&w=900&q=85",
    ],
    sustainabilityScore: 95,
    stock: 60,
    isFeatured: true,
  },
  {
    slug: "minimal-midi-dress",
    name: "Minimal Midi Dress",
    description:
      "An elegant midi dress with a simple silhouette that transitions easily from casual days to evening outings.",
    category: "Dresses",
    brand: "VERDÉ Studio",
    price: 2199,
    compareAtPrice: 2599,
    materials: ["Cotton", "Viscose"],
    colors: ["Black", "Cream", "Brown"],
    sizes: ["XS", "S", "M", "L"],
    images: [
      "https://images.unsplash.com/photo-1747396206869-75ea57b325ce?auto=format&fit=crop&w=900&q=85",
    ],
    sustainabilityScore: 82,
    stock: 25,
    isFeatured: true,
  },
  {
    slug: "organic-cotton-basic-tee",
    name: "Organic Cotton Basic Tee",
    description:
      "A wardrobe essential with a clean neckline and relaxed fit. Easy to style and comfortable to wear.",
    category: "Tops",
    brand: "VERDÉ Essentials",
    price: 899,
    compareAtPrice: null,
    materials: ["Organic Cotton"],
    colors: ["White", "Black", "Sage"],
    sizes: ["XS", "S", "M", "L", "XL"],
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900&q=85",
    ],
    sustainabilityScore: 91,
    stock: 80,
    isFeatured: false,
  },
  {
    slug: "classic-wide-leg-trousers",
    name: "Classic Wide-Leg Trousers",
    description:
      "Tailored wide-leg trousers with a relaxed fit, designed for versatile styling.",
    category: "Bottoms",
    brand: "VERDÉ Studio",
    price: 1799,
    compareAtPrice: 2199,
    materials: ["Cotton", "Linen"],
    colors: ["Beige", "Black", "Brown"],
    sizes: ["S", "M", "L", "XL"],
    images: [
      "https://images.unsplash.com/photo-1789110520148-bb52ba37759b?auto=format&fit=crop&w=900&q=85",
    ],
    sustainabilityScore: 85,
    stock: 35,
    isFeatured: false,
  },
  {
    slug: "minimal-crossbody-bag",
    name: "Minimal Crossbody Bag",
    description:
      "A compact everyday accessory with a clean design and practical storage.",
    category: "Accessories",
    brand: "VERDÉ Living",
    price: 1499,
    compareAtPrice: null,
    materials: ["Recycled Polyester"],
    colors: ["Tan", "Black", "Cream"],
    sizes: ["One Size"],
    images: [
      "https://images.unsplash.com/photo-1569484221992-2a453658fff3?auto=format&fit=crop&w=900&q=85",
    ],
    sustainabilityScore: 87,
    stock: 20,
    isFeatured: false,
  },
  {
    slug: "relaxed-cotton-sweatshirt",
    name: "Relaxed Cotton Sweatshirt",
    description:
      "A soft, relaxed-fit sweatshirt made for comfortable layering throughout the year.",
    category: "Tops",
    brand: "VERDÉ Essentials",
    price: 1699,
    compareAtPrice: 1999,
    materials: ["Cotton"],
    colors: ["Grey", "Cream", "Sage Green"],
    sizes: ["S", "M", "L", "XL"],
    images: [
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=900&q=85",
    ],
    sustainabilityScore: 80,
    stock: 40,
    isFeatured: false,
  },
];

async function main() {
  console.log("Starting VERDÉ product seeding...");

  for (const product of products) {
    const savedProduct = await prisma.product.upsert({
      where: {
        slug: product.slug,
      },
      update: product,
      create: product,
    });

    console.log(`Saved: ${savedProduct.name}`);
  }

  console.log("VERDÉ product seeding completed!");
  console.log(`Total products processed: ${products.length}`);
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
