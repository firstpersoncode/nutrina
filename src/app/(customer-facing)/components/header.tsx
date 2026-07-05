"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

export interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

// Fallback nav so the site stays usable before the config is set up.
const DEFAULT_NAV: NavItem[] = [
  { label: "About", href: "/about" },
  { label: "Products", href: "/products" },
  { label: "Promo", href: "/promo" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export function Header({
  companyName,
  logo,
  navigations,
}: {
  companyName: string;
  logo: string | null;
  navigations: NavItem[];
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const nav = navigations.length > 0 ? navigations : DEFAULT_NAV;

  return (
    <header className="sticky top-0 z-40 border-b bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-brand-dark">
          {logo ? (
            <Image src={logo} alt={companyName} width={32} height={32} className="h-8 w-8 rounded object-contain" />
          ) : null}
          {companyName}
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((item) =>
            item.children && item.children.length > 0 ? (
              <Dropdown key={item.href} label={item.label} href={item.href} items={item.children} />
            ) : (
              <NavLink key={item.href} href={item.href}>{item.label}</NavLink>
            ),
          )}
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
