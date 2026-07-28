"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter as useI18nRouter, Link } from "@/app/(customer-facing)/i18n/navigation";
import { useTranslations } from "next-intl";
import { localeLabel } from "@/app/(customer-facing)/lib/i18n";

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
  locales,
  currentLocale,
  defaultLocale,
}: {
  companyName: string;
  logo: string | null;
  navigations: NavItem[];
  locales: string[];
  currentLocale: string;
  defaultLocale: string;
}) {
  const t = useTranslations("Header");
  const i18nRouter = useI18nRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const nav = navigations.length > 0 ? navigations : DEFAULT_NAV;

  function switchLocale(next: string) {
    if (next === currentLocale) return;
    // Preserve the current search query + hash (next-intl's usePathname
    // strips them) so switching language on e.g. /search?q=… keeps the query.
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    i18nRouter.replace(`${pathname}${search}${hash}`, { locale: next });
  }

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
            i18nRouter.push(`/search?q=${encodeURIComponent(q)}`);
          }}
          className="ml-auto flex items-center"
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("search")}
            className="w-40 rounded-l-md border px-3 py-1.5 text-sm outline-none focus:border-brand md:w-64"
          />
          <button className="rounded-r-md border border-l-0 bg-brand px-3 py-1.5 text-sm text-white">
            Go
          </button>
        </form>

        <LanguageSwitcher
          locales={locales}
          currentLocale={currentLocale}
          defaultLocale={defaultLocale}
          onSelect={switchLocale}
        />
      </div>
    </header>
  );
}

function LanguageSwitcher({
  locales,
  currentLocale,
  defaultLocale,
  onSelect,
}: {
  locales: string[];
  currentLocale: string;
  defaultLocale: string;
  onSelect: (locale: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  if (locales.length <= 1) return null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
      >
        <span>{localeLabel(currentLocale)}</span>
        <span className={`text-xs transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 w-44 rounded-md border bg-white py-1 shadow-lg">
          {locales.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => {
                setOpen(false);
                onSelect(l);
              }}
              className={`flex w-full items-center justify-between px-3 py-2 text-sm hover:bg-gray-50 ${
                l === currentLocale ? "font-medium text-brand-dark" : "text-gray-700"
              }`}
            >
              <span>{localeLabel(l)}</span>
              <span className="flex items-center gap-1.5">
                <code className="text-xs text-gray-400">{l}</code>
                {l === defaultLocale && (
                  <span className="rounded bg-green-100 px-1 py-0.5 text-[10px] text-green-700">
                    default
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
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
