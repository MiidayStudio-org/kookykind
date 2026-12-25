"use client";

import { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import KookyFooter from "@/components/KookyFooter";
import CartDrawer from "@/components/CartDrawer";
import { ArrowLeft, ArrowRight, Plus, Minus, Star, Heart, Check } from "lucide-react";
import { formatPrice } from "@/lib/format";

export default function ProductDetailPage({ params }) {
  const { slug } = use(params);
  const router = useRouter();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const [reviewForm, setReviewForm] = useState({ rating: 5, title: "", comment: "" });
  const [reviewBusy, setReviewBusy] = useState(false);

  const refreshCart = useCallback(async () => {
    const res = await fetch("/api/cart", { cache: "no-store" }).catch(() => null);
    if (res?.ok) {
      const json = await res.json();
      setCart(json.data);
    }
  }, []);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/products/${slug}`);
      const json = await res.json();
      if (res.ok && json.data?.product) {
        setProduct(json.data.product);
        setRelated(json.data.related || []);
        setSelectedVariantId(json.data.product.variants?.[0]?.id || null);
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [prodRes, cartRes] = await Promise.all([
          fetch(`/api/products/${slug}`),
          fetch("/api/cart", { cache: "no-store" }).catch(() => null),
        ]);
        const prodJson = await prodRes.json();
        if (!active) return;
        if (prodRes.ok && prodJson.data?.product) {
          setProduct(prodJson.data.product);
          setRelated(prodJson.data.related || []);
          setSelectedVariantId(prodJson.data.product.variants?.[0]?.id || null);
        }
        if (cartRes?.ok) {
          const cartJson = await cartRes.json();
          if (active) setCart(cartJson.data);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  const activeVariant =
    product?.variants?.find((v) => v.id === selectedVariantId) || product?.variants?.[0];
  const displayPrice = activeVariant?.priceCents ?? product?.priceCents ?? 0;
  const stock = product?.inventory?.stockQuantity ?? 0;

  const handleAddToCart = async (buyNow = false) => {
    if (!product) return;
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product.id,
        variantId: activeVariant?.id || null,
        quantity,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setCart(json.data);
      if (buyNow) {
        router.push("/checkout");
        return;
      }
      setIsCartOpen(true);
    } else {
      setToast(json?.error?.message || "Could not add to bag");
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleWishlist = async () => {
    if (!product) return;
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id }),
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    setToast("Saved to your wishlist");
    setTimeout(() => setToast(null), 2500);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!product) return;
    setReviewBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          ...reviewForm,
        }),
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (res.ok) {
        setReviewForm({ rating: 5, title: "", comment: "" });
        await loadProduct();
        setToast("Thank you for your review!");
        setTimeout(() => setToast(null), 3000);
      }
    } finally {
      setReviewBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F5F5]">
        <Navbar cartCount={0} onOpenCart={() => setIsCartOpen(true)} />
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="h-[460px] rounded-3xl bg-white animate-pulse" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] text-[#141414]">
        <Navbar cartCount={cart?.itemCount || 0} onOpenCart={() => setIsCartOpen(true)} />
        <div className="max-w-xl mx-auto px-6 py-24 text-center space-y-4">
          <h1 className="text-3xl font-extrabold">Cookie not found</h1>
          <Link href="/products" className="inline-flex px-6 py-3 rounded-full bg-[#FF5500] text-white text-xs font-bold">
            Back to all flavors
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [{ url: "/images/hero-molten.jpg" }];

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#141414]">
      <Navbar cartCount={cart?.itemCount || 0} onOpenCart={() => setIsCartOpen(true)} />

      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-10 space-y-16">
        <Link href="/products" className="inline-flex items-center gap-2 text-xs font-bold text-[#141414]/65 hover:text-[#141414]">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to flavors</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-square w-full rounded-3xl overflow-hidden bg-[#141414] group">
              <Image
                src={images[selectedImage]?.url || "/images/hero-molten.jpg"}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover group-hover:scale-110 transition-transform duration-700"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(idx)}
                    className={`relative w-20 h-20 rounded-2xl overflow-hidden cursor-pointer border-2 ${
                      selectedImage === idx ? "border-[#FF5500]" : "border-transparent opacity-70"
                    }`}
                  >
                    <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-8 sm:p-10 border border-[#141414]/5 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF5500]">
                  {product.category?.name}
                </span>
                <button
                  type="button"
                  onClick={handleWishlist}
                  className="w-9 h-9 rounded-full bg-[#F5F5F5] hover:bg-[#FF5500] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Heart className="w-4 h-4" />
                </button>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{product.name}</h1>
              <p className="text-sm text-[#141414]/65 leading-relaxed">{product.description}</p>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#141414]">{formatPrice(displayPrice)}</span>
              {product.compareAtCents && (
                <span className="text-sm line-through text-[#141414]/40">{formatPrice(product.compareAtCents)}</span>
              )}
              <span className="text-xs font-semibold text-[#141414]/50">
                • {activeVariant?.weightGrams || product.weightGrams}g
              </span>
            </div>

            {/* Variants */}
            {product.variants?.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-[#141414]/55">Pack Size</div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-4 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                        activeVariant?.id === v.id
                          ? "bg-[#141414] text-white"
                          : "bg-[#F5F5F5] text-[#141414]"
                      }`}
                    >
                      {v.name} — {formatPrice(v.priceCents)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Dietary labels */}
            {product.dietaryLabels?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.dietaryLabels.map((lbl) => (
                  <span key={lbl} className="px-3 py-1 rounded-full bg-[#F5F5F5] text-[11px] font-bold text-[#141414]/75">
                    {lbl}
                  </span>
                ))}
              </div>
            )}

            {/* Stock & Actions */}
            <div className="space-y-3 pt-2">
              <div className="text-xs font-bold">
                {stock > 0 ? (
                  <span className="text-emerald-700">In Stock ({stock} warm bakes available)</span>
                ) : (
                  <span className="text-[#FF5500]">Sold Out — Next batch baking soon</span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-3 bg-[#F5F5F5] rounded-full px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-sm font-extrabold w-5 text-center">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, stock), q + 1))}
                    className="cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={stock === 0}
                  onClick={() => handleAddToCart(false)}
                  className="flex-1 py-3.5 px-6 rounded-full bg-[#FF5500] hover:bg-[#E64D00] disabled:opacity-40 text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
                >
                  Add to Bag
                </button>

                <button
                  type="button"
                  disabled={stock === 0}
                  onClick={() => handleAddToCart(true)}
                  className="py-3.5 px-6 rounded-full bg-[#141414] hover:bg-black disabled:opacity-40 text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
                >
                  Buy Now
                </button>
              </div>
            </div>

            {/* Ingredients & Allergens */}
            <div className="pt-4 border-t border-[#141414]/10 space-y-3 text-xs">
              <div>
                <span className="font-bold text-[#141414] block mb-1">Ingredients</span>
                <p className="text-[#141414]/65 leading-relaxed">{product.ingredients}</p>
              </div>
              <div>
                <span className="font-bold text-[#141414] block mb-1">Allergens</span>
                <p className="text-[#141414]/65">{product.allergens}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white rounded-3xl p-8 border border-[#141414]/5 space-y-6">
            <h2 className="text-2xl font-extrabold">Customer Reviews ({product.reviews?.length || 0})</h2>
            {product.reviews?.length === 0 ? (
              <p className="text-xs text-[#141414]/60">No reviews yet. Be the first to review this bake!</p>
            ) : (
              <div className="space-y-5">
                {product.reviews.map((rev) => (
                  <div key={rev.id} className="pb-5 border-b border-[#141414]/10 last:border-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">{rev.authorName}</span>
                      <div className="flex gap-0.5 text-[#FF5500]">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                    {rev.title && <div className="text-sm font-bold">{rev.title}</div>}
                    <p className="text-xs text-[#141414]/70">{rev.comment}</p>
                    {rev.adminReply && (
                      <div className="p-3 rounded-xl bg-[#F5F5F5] text-xs">
                        <span className="font-bold text-[#FF5500]">Bakehouse reply: </span>
                        {rev.adminReply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleReviewSubmit} className="lg:col-span-5 bg-white rounded-3xl p-8 border border-[#141414]/5 space-y-4 h-fit">
            <h3 className="text-lg font-extrabold">Write a review</h3>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setReviewForm({ ...reviewForm, rating: r })}
                  className={`cursor-pointer ${r <= reviewForm.rating ? "text-[#FF5500]" : "text-[#141414]/20"}`}
                >
                  <Star className="w-5 h-5 fill-current" />
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Headline (optional)"
              value={reviewForm.title}
              onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5F5F5] text-xs focus:outline-none"
            />
            <textarea
              required
              rows={3}
              placeholder="How was the molten center?"
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-[#F5F5F5] text-xs focus:outline-none"
            />
            <button
              type="submit"
              disabled={reviewBusy}
              className="w-full py-3 rounded-full bg-[#141414] hover:bg-[#FF5500] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {reviewBusy ? "Submitting..." : "Post Review"}
            </button>
          </form>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="space-y-5">
            <h2 className="text-2xl font-extrabold">Pair with more flavors</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  className="group relative h-[260px] rounded-2xl overflow-hidden bg-[#141414]"
                >
                  <Image
                    src={item.images?.[0]?.url || "/images/hero-molten.jpg"}
                    alt={item.name}
                    fill
                    sizes="25vw"
                    className="object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white flex items-end justify-between">
                    <div>
                      <div className="text-sm font-bold">{item.name}</div>
                      <div className="text-xs text-white/75">{formatPrice(item.priceCents)}</div>
                    </div>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </Link>
              ))}
            </div>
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
