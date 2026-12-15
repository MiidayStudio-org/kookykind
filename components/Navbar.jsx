"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, ShoppingBag, Menu, X, User } from "lucide-react";

export default function Navbar({ cartCount = 0, onOpenCart }) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    router.push(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#F5F5F5]/90 backdrop-blur-md border-b border-[#141414]/5">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-4 flex items-center justify-between gap-4">
        
        {/* Left: Brand Wordmark */}
        <Link href="/" className="flex items-center group select-none">
          <span className="font-brand text-xl sm:text-2xl font-extrabold tracking-tight text-[#141414] group-hover:text-[#FF5500] transition-colors">
            KOOKY KIND
          </span>
        </Link>

        {/* Center: Clean Minimal Navigation */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-[#141414]/75">
          <Link href="/products" className="hover:text-[#141414] transition-colors">Flavors</Link>
          <Link href="/box-builder" className="hover:text-[#141414] transition-colors">Box Builder</Link>
          <a href="/#about" className="hover:text-[#141414] transition-colors">About</a>
          <Link href="/orders/track" className="hover:text-[#141414] transition-colors">Track Order</Link>
          <a href="/#journal" className="hover:text-[#141414] transition-colors">Journal</a>
        </nav>

        {/* Right: Search, Account, Cart & Circular Menu Button */}
        <div className="flex items-center gap-2.5">
          {searchOpen ? (
            <form onSubmit={handleSearchSubmit} className="flex items-center bg-white rounded-full px-3 py-1.5 border border-[#141414]/10 shadow-xs">
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cookies..."
                className="w-32 sm:w-44 text-xs bg-transparent focus:outline-none text-[#141414]"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="text-[#141414]/40 hover:text-[#141414] cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search cookies"
              className="w-9 h-9 rounded-full bg-white hover:bg-[#141414] hover:text-white text-[#141414] flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          <Link
            href="/account"
            aria-label="Account"
            className="w-9 h-9 rounded-full bg-white hover:bg-[#141414] hover:text-white text-[#141414] flex items-center justify-center transition-colors shadow-2xs"
          >
            <User className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Open cart"
            className="relative w-9 h-9 rounded-full bg-white hover:bg-[#141414] hover:text-white text-[#141414] flex items-center justify-center transition-colors shadow-2xs cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF5500] text-white text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
            className="md:hidden w-9 h-9 rounded-full bg-white text-[#141414] flex items-center justify-center shadow-2xs cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[#141414]/10 px-6 py-4 space-y-3 text-sm font-semibold">
          <Link href="/products" onClick={() => setMobileOpen(false)} className="block py-1">Flavors</Link>
          <Link href="/box-builder" onClick={() => setMobileOpen(false)} className="block py-1">Box Builder</Link>
          <Link href="/orders/track" onClick={() => setMobileOpen(false)} className="block py-1">Track Order</Link>
          <Link href="/account" onClick={() => setMobileOpen(false)} className="block py-1">My Account</Link>
          <Link href="/login" onClick={() => setMobileOpen(false)} className="block py-1 text-[#FF5500]">Sign In</Link>
        </div>
      )}
    </header>
  );
}
