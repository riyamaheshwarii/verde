
import { prisma } from "@/lib/prisma";
import ShopClient from "./ShopClient";

export const instant = false;

export default async function ShopPage() {
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      stock: {
        gt: 0,
      },
    },
    orderBy: [
      { isFeatured: "desc" },
      { createdAt: "desc" },
    ],
  });

  // Convert Prisma Decimal values into regular numbers
  // before passing the products to the client component.
  const formattedProducts = products.map((product) => ({
    ...product,
    price: Number(product.price),
    compareAtPrice: product.compareAtPrice
      ? Number(product.compareAtPrice)
      : null,
    createdAt: product.createdAt.toISOString(),
  }));

  return <ShopClient products={formattedProducts} />;
}
