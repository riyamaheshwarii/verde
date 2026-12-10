
"use client";

import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  LogOut,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";

type Product = {
  id: string;
  name: string;
  slug: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
};

type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    quantity: number;
    size: string;
    color: string;
    price: number;
  }[];
};

type Stats = {
  products: number;
  activeProducts: number;
  orders: number;
  revenue: number;
};

const emptyProduct = {
  name: "",
  slug: "",
  description: "",
  category: "Tops",
  brand: "VERDÉ",
  price: "",
  stock: "10",
  materials: "Organic Cotton",
  colors: "White, Beige",
  sizes: "XS, S, M, L, XL",
  images: "",
  sustainabilityScore: "80",
  isFeatured: false,
};

const orderStatuses = [
  "PLACED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const [activeTab, setActiveTab] = useState<
    "overview" | "products" | "orders"
  >("overview");

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Stats>({
    products: 0,
    activeProducts: 0,
    orders: 0,
    revenue: 0,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState(emptyProduct);

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const [productResponse, orderResponse] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/admin/orders"),
      ]);

      if (
        productResponse.status === 401 ||
        orderResponse.status === 401
      ) {
        setLoggedIn(false);
        return;
      }

      if (!productResponse.ok || !orderResponse.ok) {
        throw new Error("Unable to load dashboard data.");
      }

      const productData = await productResponse.json();
      const orderData = await orderResponse.json();

      setProducts(productData);
      setOrders(orderData);

      setStats({
        products: productData.length,
        activeProducts: productData.filter(
          (product: Product) => product.isActive
        ).length,
        orders: orderData.length,
        revenue: orderData
          .filter((order: Order) => order.paymentStatus === "PAID")
          .reduce(
            (total: number, order: Order) => total + order.total,
            0
          ),
      });

      setLoggedIn(true);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginLoading(true);
    setLoginError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Login failed.");
      }

      setPassword("");
      await loadDashboard();
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Unable to log in."
      );
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setLoggedIn(false);
    setProducts([]);
    setOrders([]);
    setActiveTab("overview");
  }

  async function createProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: productForm.name,
          slug: productForm.slug,
          description: productForm.description,
          category: productForm.category,
          brand: productForm.brand,
          price: Number(productForm.price),
          stock: Number(productForm.stock),
          materials: productForm.materials
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
          colors: productForm.colors
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
          sizes: productForm.sizes
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
          images: productForm.images
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
          sustainabilityScore: Number(
            productForm.sustainabilityScore
          ),
          isFeatured: productForm.isFeatured,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not create product.");
      }

      setProductForm(emptyProduct);
      setShowProductForm(false);
      setSuccess("Product added successfully.");
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create product."
      );
    }
  }

  async function updateProduct(
    id: string,
    updates: Partial<Product>
  ) {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Product update failed.");
      }

      setSuccess("Product updated successfully.");
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Product update failed."
      );
    }
  }

  async function toggleProduct(product: Product) {
    await updateProduct(product.id, {
      isActive: !product.isActive,
    });
  }

  async function updateOrderStatus(id: string, status: string) {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Order update failed.");
      }

      setSuccess("Order status updated.");
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Order update failed."
      );
    }
  }

  const money = (amount: number) =>
    `₹${amount.toLocaleString("en-IN")}`;

  if (!loggedIn) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f7f2] px-5 text-[#252b23]">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md rounded-2xl border border-[#e8e6dc] bg-white p-8 shadow-sm"
        >
          <p className="text-center text-[10px] tracking-[0.3em] text-[#75836b]">
            VERDÉ MANAGEMENT
          </p>

          <h1 className="mt-4 text-center font-serif text-4xl">
            Admin Login
          </h1>

          <p className="mt-3 text-center text-sm text-[#77796f]">
            Sign in to manage your store.
          </p>

          <label className="mt-8 block text-xs text-[#77796f]">
            Admin password
          </label>

          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            className="mt-2 w-full rounded-lg border border-[#e8e6dc] px-4 py-3 text-sm outline-none focus:border-[#75836b]"
            placeholder="Enter admin password"
          />

          {loginError && (
            <p className="mt-3 text-sm text-red-600">{loginError}</p>
          )}

          <button
            type="submit"
            disabled={loginLoading}
            className="mt-6 w-full rounded-lg bg-[#75836b] py-3 text-sm text-white transition hover:bg-[#5e6d55] disabled:opacity-50"
          >
            {loginLoading ? "Signing in..." : "Sign in"}
          </button>

          <a
            href="/"
            className="mt-6 block text-center text-xs text-[#77796f] hover:text-[#252b23]"
          >
            Return to VERDÉ
          </a>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f8f7f2] text-[#252b23]">
      <header className="border-b border-[#e8e6dc] bg-white">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-5 md:px-8">
          <div>
            <p className="font-serif text-2xl tracking-[0.15em]">
              VERDÉ
            </p>
            <p className="mt-1 text-[9px] tracking-[0.2em] text-[#75836b]">
              ADMINISTRATION
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-xs text-[#77796f] hover:text-red-600"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-5 py-8 md:px-8">
        <div className="mb-8">
          <p className="text-[10px] tracking-[0.25em] text-[#75836b]">
            STORE MANAGEMENT
          </p>
          <h1 className="mt-2 font-serif text-4xl">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#77796f]">
            Manage products, orders and store activity.
          </p>
        </div>

        <nav className="mb-8 flex flex-wrap gap-2">
          {[
            { id: "overview", label: "Overview", icon: LayoutDashboard },
            { id: "products", label: "Products", icon: Package },
            { id: "orders", label: "Orders", icon: ShoppingCart },
          ].map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                onClick={() =>
                  setActiveTab(tab.id as typeof activeTab)
                }
                className={`flex items-center gap-2 rounded-lg px-5 py-3 text-xs transition ${
                  activeTab === tab.id
                    ? "bg-[#75836b] text-white"
                    : "border border-[#e8e6dc] bg-white text-[#77796f] hover:border-[#75836b]"
                }`}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-[#dce5d5] bg-[#eef2e9] p-4 text-sm text-[#52634a]">
            {success}
          </div>
        )}

        {loading && (
          <p className="mb-5 text-sm text-[#77796f]">
            <RefreshCw className="mr-2 inline animate-spin" size={14} />
            Refreshing dashboard...
          </p>
        )}

        {activeTab === "overview" && (
          <section>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                {
                  label: "Total products",
                  value: stats.products,
                  icon: Package,
                },
                {
                  label: "Active products",
                  value: stats.activeProducts,
                  icon: LayoutDashboard,
                },
                {
                  label: "Total orders",
                  value: stats.orders,
                  icon: ShoppingCart,
                },
                {
                  label: "Paid revenue",
                  value: money(stats.revenue),
                  icon: ShoppingCart,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="rounded-xl border border-[#e8e6dc] bg-white p-6"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-[#77796f]">
                        {item.label}
                      </p>
                      <Icon size={18} className="text-[#75836b]" />
                    </div>
                    <p className="mt-5 font-serif text-3xl">
                      {item.value}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 rounded-xl border border-[#e8e6dc] bg-white p-6">
              <h2 className="font-serif text-2xl">Recent orders</h2>

              {orders.length === 0 ? (
                <p className="mt-5 text-sm text-[#77796f]">
                  No orders have been placed yet.
                </p>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="border-b border-[#e8e6dc] text-xs text-[#77796f]">
                      <tr>
                        <th className="py-3">Order</th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map((order) => (
                        <tr
                          key={order.id}
                          className="border-b border-[#f0efe9]"
                        >
                          <td className="py-4">{order.orderNumber}</td>
                          <td>{order.customerName}</td>
                          <td>{money(order.total)}</td>
                          <td>{order.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <button
                onClick={() => setActiveTab("orders")}
                className="mt-5 text-xs text-[#75836b] hover:underline"
              >
                View all orders →
              </button>
            </div>
          </section>
        )}

        {activeTab === "products" && (
          <section>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl">Products</h2>
                <p className="mt-1 text-xs text-[#77796f]">
                  Manage your product catalogue and stock.
                </p>
              </div>

              <button
                onClick={() => setShowProductForm(!showProductForm)}
                className="flex items-center gap-2 rounded-lg bg-[#75836b] px-4 py-3 text-xs text-white hover:bg-[#5e6d55]"
              >
                {showProductForm ? <X size={15} /> : <Plus size={15} />}
                {showProductForm ? "Close form" : "Add product"}
              </button>
            </div>

            {showProductForm && (
              <form
                onSubmit={createProduct}
                className="mb-8 rounded-xl border border-[#e8e6dc] bg-white p-6"
              >
                <h3 className="mb-5 font-serif text-xl">
                  Add a new product
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    ["name", "Product name"],
                    ["slug", "URL slug (e.g. organic-cotton-shirt)"],
                    ["brand", "Brand"],
                    ["category", "Category"],
                    ["price", "Price in ₹"],
                    ["stock", "Stock quantity"],
                    ["sustainabilityScore", "Sustainability score (0–100)"],
                    ["materials", "Materials (comma separated)"],
                    ["colors", "Colors (comma separated)"],
                    ["sizes", "Sizes (comma separated)"],
                    ["images", "Image URLs (comma separated)"],
                  ].map(([key, label]) => (
                    <label key={key} className="text-xs text-[#77796f]">
                      {label}
                      <input
                        required={["name", "slug", "brand", "price"].includes(key)}
                        type={
                          ["price", "stock", "sustainabilityScore"].includes(key)
                            ? "number"
                            : "text"
                        }
                        min={
                          ["price", "stock", "sustainabilityScore"].includes(key)
                            ? 0
                            : undefined
                        }
                        value={productForm[key as keyof typeof productForm] as string}
                        onChange={(event) =>
                          setProductForm((previous) => ({
                            ...previous,
                            [key]: event.target.value,
                          }))
                        }
                        className="mt-2 w-full rounded-lg border border-[#e8e6dc] px-3 py-3 text-sm text-[#252b23] outline-none focus:border-[#75836b]"
                      />
                    </label>
                  ))}
                </div>

                <label className="mt-5 flex items-center gap-2 text-xs text-[#77796f]">
                  <input
                    type="checkbox"
                    checked={productForm.isFeatured}
                    onChange={(event) =>
                      setProductForm((previous) => ({
                        ...previous,
                        isFeatured: event.target.checked,
                      }))
                    }
                  />
                  Feature this product on the homepage
                </label>

                <button
                  type="submit"
                  className="mt-6 rounded-lg bg-[#75836b] px-6 py-3 text-xs text-white hover:bg-[#5e6d55]"
                >
                  Save product
                </button>
              </form>
            )}

            <div className="overflow-x-auto rounded-xl border border-[#e8e6dc] bg-white">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="border-b border-[#e8e6dc] bg-[#fbfaf7] text-xs text-[#77796f]">
                  <tr>
                    <th className="p-4">Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Featured</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="border-b border-[#f0efe9]"
                    >
                      <td className="p-4">
                        <p className="font-medium">{product.name}</p>
                        <p className="mt-1 text-xs text-[#92958a]">
                          {product.slug}
                        </p>
                      </td>
                      <td>{product.category}</td>
                      <td>{money(product.price)}</td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          defaultValue={product.stock}
                          onBlur={(event) => {
                            const stock = Number(event.target.value);
                            if (
                              Number.isInteger(stock) &&
                              stock >= 0 &&
                              stock !== product.stock
                            ) {
                              updateProduct(product.id, { stock });
                            }
                          }}
                          className="w-20 rounded border border-[#e8e6dc] px-2 py-2"
                        />
                      </td>
                      <td>{product.isFeatured ? "Yes" : "No"}</td>
                      <td>
                        <span
                          className={
                            product.isActive
                              ? "text-xs text-[#52634a]"
                              : "text-xs text-red-600"
                          }
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => toggleProduct(product)}
                          className="text-xs text-[#75836b] hover:underline"
                        >
                          {product.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {products.length === 0 && (
                <p className="p-8 text-center text-sm text-[#77796f]">
                  No products found.
                </p>
              )}
            </div>
          </section>
        )}

        {activeTab === "orders" && (
          <section>
            <h2 className="font-serif text-2xl">Orders</h2>
            <p className="mt-1 text-xs text-[#77796f]">
              Review customer orders and update their status.
            </p>

            <div className="mt-6 space-y-4">
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="rounded-xl border border-[#e8e6dc] bg-white p-5 md:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="font-serif text-xl">
                        {order.orderNumber}
                      </p>
                      <p className="mt-1 text-xs text-[#77796f]">
                        {order.customerName} · {order.email}
                      </p>
                      <p className="mt-1 text-xs text-[#92958a]">
                        {new Date(order.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-medium">{money(order.total)}</p>
                      <p className="mt-1 text-xs text-[#77796f]">
                        Payment: {order.paymentStatus}
                      </p>
                    </div>
                  </div>

                  <div className="my-5 border-t border-[#e8e6dc]" />

                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap justify-between gap-2 text-xs"
                      >
                        <span>
                          {item.productName} × {item.quantity}
                          {" · "}
                          {item.size}, {item.color}
                        </span>
                        <span>{money(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#77796f]">
                      Order status
                    </span>

                    <select
                      value={order.status}
                      onChange={(event) =>
                        updateOrderStatus(order.id, event.target.value)
                      }
                      className="rounded-lg border border-[#e8e6dc] bg-white px-3 py-2 text-xs outline-none focus:border-[#75836b]"
                    >
                      {orderStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </article>
              ))}

              {orders.length === 0 && (
                <div className="rounded-xl border border-[#e8e6dc] bg-white p-10 text-center text-sm text-[#77796f]">
                  No orders have been placed yet.
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
