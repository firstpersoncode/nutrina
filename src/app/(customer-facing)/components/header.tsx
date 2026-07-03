"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface DropdownItem {
  id: string;
  title: string;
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
  const [open, setOpen] = useState<"products" | "promo" | null>(null);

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
            open={open === "products"}
            onToggle={() => setOpen(open === "products" ? null : "products")}
            items={featuredProducts.map((p) => ({ label: p.title, href: `/products/${p.id}` }))}
          />
          <Dropdown
            label="Promo"
            href="/promo"
            open={open === "promo"}
            onToggle={() => setOpen(open === "promo" ? null : "promo")}
            items={featuredPromos.map((p) => ({ label: p.title, href: `/promo/${p.id}` }))}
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
  open,
  onToggle,
}: {
  label: string;
  href: string;
  items: { label: string; href: string }[];
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="relative">
      <div className="flex items-center">
        <Link href={href} className="rounded px-3 py-2 text-sm font-medium text-gray-700 hover:text-brand-dark">
          {label}
        </Link>
        <button onClick={onToggle} className="px-1 text-gray-400" aria-label={`${label} menu`}>
          ▾
        </button>
      </div>
      {open && items.length > 0 && (
        <div className="absolute left-0 top-full z-50 mt-1 w-56 rounded-md border bg-white py-1 shadow-lg">
          {items.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              onClick={onToggle}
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
