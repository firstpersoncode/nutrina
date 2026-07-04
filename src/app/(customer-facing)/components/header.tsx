"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface DropdownItem {
  title: string;
  href: string;
}

export function Header({
  featuredProducts,
  featuredPromos,
}: {
  featuredProducts: DropdownItem[];
  featuredPromos: DropdownItem[];
}) {
  const router = useRouter();
  const [q, setQ] = useState("");

  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Link href="/" className="text-xl font-bold text-brand-dark">
          Nutrina
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink href="/about">About</NavLink>

          <Dropdown
            label="Products"
            href="/products"
            items={featuredProducts.map((p) => ({ label: p.title, href: p.href }))}
          />
          <Dropdown
            label="Promo"
            href="/promo"
            items={featuredPromos.map((p) => ({ label: p.title, href: p.href }))}
          />

          <NavLink href="/blog">Blog</NavLink>
          <NavLink href="/contact">Contact</NavLink>
        </nav>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/search?q=${encodeURIComponent(q)}`);
          }}
          className="ml-auto flex items-center"
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products, promos, blog…"
            className="w-40 rounded-l-md border px-3 py-1.5 text-sm outline-none focus:border-brand md:w-64"
          />
          <button className="rounded-r-md border border-l-0 bg-brand px-3 py-1.5 text-sm text-white">
            Go
          </button>
        </form>
      </div>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="rounded px-3 py-2 text-sm font-medium text-gray-700 hover:text-brand-dark">
      {children}
    </Link>
  );
}

function Dropdown({
  label,
  href,
  items,
}: {
  label: string;
  href: string;
  items: { label: string; href: string }[];
}) {
  const [hovered, setHovered] = useState(false);
  const [locked, setLocked] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const open = hovered || locked;

  // Clicking the parent locks the menu open; click outside closes it.
  useEffect(() => {
    if (!locked) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setLocked(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [locked]);

  const close = () => {
    setLocked(false);
    setHovered(false);
  };

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={() => setLocked((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-1 rounded px-3 py-2 text-sm font-medium text-gray-700 hover:text-brand-dark"
      >
        {label}
        <span className={`text-xs transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 w-56 rounded-md border bg-white py-1 shadow-lg">
          <Link
            href={href}
            onClick={close}
            className="block px-4 py-2 text-sm font-medium text-brand-dark hover:bg-gray-50"
          >
            All {label}
          </Link>
          {items.length > 0 && <div className="my-1 border-t" />}
          {items.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              onClick={close}
              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              {it.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
