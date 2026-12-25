"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import KookyFooter from "@/components/KookyFooter";
import CartDrawer from "@/components/CartDrawer";
import { Search, Plus, ArrowRight, SlidersHorizontal, Check } from "lucide-react";
import { formatPrice } from "@/lib/format";

function CatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loadedQuery, setLoadedQuery] = useState("");
  const [error, setError] = useState("");
  const [cart, setCart] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "all");
  const [sort, setSort] = useState(searchParams.get("sort") || "popular");
  const [filter, setFilter] = useState(searchParams.get("filter") || "");
  const [page, setPage] = useState(Number(searchParams.get("page") || 1));

  const queryParams = new URLSearchParams();
  if (q) queryParams.set("q", q);
  if (category && category !== "all") queryParams.set("category", category);
  if (sort) queryParams.set("sort", sort);
  if (filter) queryParams.set("filter", filter);
  queryParams.set("page", String(page));
  queryParams.set("limit", "8");
  const queryString = queryParams.toString();
  const loading = loadedQuery !== queryString;

  const refreshCart = useCallback(async () => {
    const res = await fetch("/api/cart", { cache: "no-store" }).catch(() => null);
    if (res?.ok) {
      const json = await res.json();
      setCart(json.data);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/cart", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (active && j) setCart(j.data);
      })
      .catch(() => {});
    fetch("/api/categories")
      .then((r) => r.json())
      .then((j) => {
        if (active) setCategories(j.data?.categories || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/products?${queryString}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j?.error?.message || "Failed to load catalog");
        if (active) {
          setError("");
          setProducts(j.data?.products || []);
          setMeta(j.meta || { page: 1, totalPages: 1, total: 0 });
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoadedQuery(queryString);
      });

    return () => {
      active = false;
    };
  }, [queryString]);

  const handleAddToCart = async (product) => {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        variantId: product.variants?.[0]?.id || null,
        quantity: 1,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setCart(json.data);
      setToast(`Added "${product.name}" to your bag`);
    } else {
      setToast(json?.error?.message || "Out of stock");
    }
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#141414]">
      <Navbar cartCount={cart?.itemCount || 0} onOpenCart={() => setIsCartOpen(true)} />

      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF5500]">
              HEARTH MENU
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#141414]">
              All flavors.
            </h1>
          </div>

          <Link
            href="/box-builder"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FF5500] hover:bg-[#E64D00] text-white text-xs font-bold self-start md:self-auto"
          >
            <span>Build custom 4/6/9/12 box</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-2xl p-4 border border-[#141414]/5 flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#141414]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search flavors, chocolate, matcha..."
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#F5F5F5] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#FF5500]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setFilter("");
                setPage(1);
              }}
              className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                category === "all" && !filter
                  ? "bg-[#141414] text-white"
                  : "bg-[#F5F5F5] text-[#141414]/70 hover:text-[#141414]"
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.slug);
                  setFilter("");
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                  category === cat.slug
                    ? "bg-[#141414] text-white"
                    : "bg-[#F5F5F5] text-[#141414]/70 hover:text-[#141414]"
                }`}
              >
                {cat.name}
              </button>
            ))}

            <div className="flex items-center gap-1.5 pl-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#141414]/50" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-[#F5F5F5] rounded-full px-3.5 py-2 text-xs font-bold text-[#141414] focus:outline-none cursor-pointer"
              >
                <option value="popular">Popular</option>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Grid States */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-[340px] rounded-2xl bg-white animate-pulse p-5" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl p-10 text-center space-y-3 border border-[#141414]/5">
            <div className="text-sm font-bold text-[#FF5500]">{error}</div>
            <button
              type="button"
              onClick={() => router.refresh()}
              className="px-5 py-2 rounded-full bg-[#141414] text-white text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center space-y-3 border border-[#141414]/5">
            <h3 className="text-lg font-extrabold">No cookies match your search</h3>
            <p className="text-xs text-[#141414]/60">Try clearing your filters or searching for chocolate or matcha.</p>
            <button
              type="button"
              onClick={() => {
                setQ("");
                setCategory("all");
                setFilter("");
              }}
              className="px-5 py-2.5 rounded-full bg-[#FF5500] text-white text-xs font-bold cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => {
              const stock = product.inventory?.stockQuantity ?? 0;
              const imgUrl = product.images?.[0]?.url || "/images/hero-molten.jpg";

              return (
                <div
                  key={product.id}
                  className="group relative h-[350px] rounded-2xl overflow-hidden bg-[#141414] shadow-xs"
                >
                  <Image
                    src={imgUrl}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/95 via-[#141414]/25 to-transparent pointer-events-none" />

                  <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5">
                    <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-white text-[10px] font-bold">
                      {product.category?.name}
                    </span>
                    {stock === 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-[#FF5500] text-white text-[10px] font-bold">
                        Sold Out
                      </span>
                    )}
                  </div>

                  {stock > 0 && (
                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white hover:bg-[#FF5500] text-[#141414] hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}

                  <Link
                    href={`/products/${product.slug}`}
                    className="absolute bottom-4 left-4 right-4 z-10 flex items-end justify-between gap-2 text-white"
                  >
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold leading-snug group-hover:text-[#FF5500] transition-colors">
                        {product.name}
                      </h3>
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <span>{formatPrice(product.priceCents)}</span>
                        {product.compareAtCents && (
                          <span className="line-through text-white/45 text-[11px]">
                            {formatPrice(product.compareAtCents)}
                          </span>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-white/80 group-hover:translate-x-1 transition-transform flex-shrink-0" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-4">
            {[...Array(meta.totalPages)].map((_, idx) => {
              const p = idx + 1;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-full text-xs font-bold cursor-pointer ${
                    page === p ? "bg-[#141414] text-white" : "bg-white text-[#141414]"
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <KookyFooter />

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#141414] text-white rounded-full px-5 py-3 shadow-xl flex items-center gap-2 text-xs font-bold">
          <Check className="w-4 h-4 text-[#FF5500]" />
          <span>{toast}</span>
        </div>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onRefreshCart={refreshCart}
      />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F5F5]" />}>
      <CatalogContent />
    </Suspense>
  );
}
