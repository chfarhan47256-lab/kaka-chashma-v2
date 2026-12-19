"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { Logo } from "./Logo";
import { useCartStore } from "@/store/cart";

const categories = [
  { name: "Aviator", href: "/shop?category=aviator" },
  { name: "Wayfarer", href: "/shop?category=wayfarer" },
  { name: "Round", href: "/shop?category=round" },
  { name: "Rectangle", href: "/shop?category=rectangle" },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const cartCount = useCartStore((s) => s.getItemCount());

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-border">
      <div className="container-custom">
        <div className="flex h-16 items-center justify-between md:h-20">
          {/* Mobile menu button */}
          <button
            className="lg:hidden p-2 -ml-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Logo */}
          <div className="flex-shrink-0">
            <Logo />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            <Link
              href="/"
              className="text-sm font-medium tracking-wide text-brand-black hover:text-brand-gold transition-colors"
            >
              Home
            </Link>
            <Link
              href="/shop"
              className="text-sm font-medium tracking-wide text-brand-black hover:text-brand-gold transition-colors"
            >
              Shop
            </Link>
            <div className="relative group">
              <button className="flex items-center gap-1 text-sm font-medium tracking-wide text-brand-black hover:text-brand-gold transition-colors">
                Categories
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              <div className="absolute left-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                <div className="bg-white border border-border shadow-lg py-2 min-w-[180px]">
                  {categories.map((cat) => (
                    <Link
                      key={cat.name}
                      href={cat.href}
                      className="block px-4 py-2.5 text-sm text-brand-dark hover:bg-brand-cream hover:text-brand-black transition-colors"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <Link
              href="/about"
              className="text-sm font-medium tracking-wide text-brand-black hover:text-brand-gold transition-colors"
            >
              About
            </Link>
            <Link
              href="/contact"
              className="text-sm font-medium tracking-wide text-brand-black hover:text-brand-gold transition-colors"
            >
              Contact
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2.5 text-brand-black hover:text-brand-gold transition-colors"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>
            <Link
              href="/account"
              className="p-2.5 text-brand-black hover:text-brand-gold transition-colors hidden sm:block"
              aria-label="Account"
            >
              <User className="h-5 w-5" />
            </Link>
            <Link
              href="/wishlist"
              className="p-2.5 text-brand-black hover:text-brand-gold transition-colors relative"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
            </Link>
            <Link
              href="/cart"
              className="p-2.5 text-brand-black hover:text-brand-gold transition-colors relative"
              aria-label="Shopping cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-gold text-[10px] font-medium text-brand-black">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-border bg-white">
          <nav className="container-custom py-4 space-y-1">
            <Link
              href="/"
              className="block py-3 text-sm font-medium tracking-wide"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/shop"
              className="block py-3 text-sm font-medium tracking-wide"
              onClick={() => setMobileMenuOpen(false)}
            >
              Shop
            </Link>
            <button
              className="flex w-full items-center justify-between py-3 text-sm font-medium tracking-wide"
              onClick={() => setCategoriesOpen(!categoriesOpen)}
            >
              Categories
              <ChevronDown
                className={`h-4 w-4 transition-transform ${categoriesOpen ? "rotate-180" : ""}`}
              />
            </button>
            {categoriesOpen && (
              <div className="pl-4 space-y-1 pb-2">
                {categories.map((cat) => (
                  <Link
                    key={cat.name}
                    href={cat.href}
                    className="block py-2 text-sm text-muted-foreground"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
            <Link
              href="/about"
              className="block py-3 text-sm font-medium tracking-wide"
              onClick={() => setMobileMenuOpen(false)}
            >
              About
            </Link>
            <Link
              href="/contact"
              className="block py-3 text-sm font-medium tracking-wide"
              onClick={() => setMobileMenuOpen(false)}
            >
              Contact
            </Link>
            <Link
              href="/account"
              className="block py-3 text-sm font-medium tracking-wide sm:hidden"
              onClick={() => setMobileMenuOpen(false)}
            >
              Account
            </Link>
          </nav>
        </div>
      )}

      {/* Search bar */}
      {searchOpen && (
        <div className="border-t border-border bg-white">
          <div className="container-custom py-3">
            <form
              action="/shop"
              method="get"
              className="flex gap-2"
              onSubmit={() => setSearchOpen(false)}
            >
              <input
                type="search"
                name="q"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sunglasses..."
                autoFocus
                className="flex-1 border border-border px-4 py-2.5 text-sm focus:outline-none focus:border-brand-gold"
              />
              <button
                type="submit"
                className="bg-brand-black px-6 py-2.5 text-sm font-medium uppercase tracking-wider text-white hover:bg-brand-dark"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
