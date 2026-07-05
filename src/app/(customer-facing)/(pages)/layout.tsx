import type { Metadata } from "next";
import "./globals.css";
import { QueryProvider } from "@/app/(customer-facing)/components/query-provider";
import { Header } from "../components/header";
import { Footer } from "../components/footer";
import { getResolvedContent } from "@/app/(customer-facing)/lib/catalog";

export const metadata: Metadata = {
  title: { default: "Nutrina", template: "%s | Nutrina" },
  description: "Nutrina — healthy meals delivered.",
};

// Customer-facing pages are data-driven; render on demand (no build-time DB).
export const dynamic = "force-dynamic";

// Root layout for the customer-facing module (self-contained).
export default async function CustomerFacingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = await getResolvedContent();

  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <div className="flex min-h-screen flex-col">
            <Header
              featuredProducts={content.featuredProducts.map((p) => ({ title: p.title, href: `/products/${p.code ?? p.id}` }))}
              featuredPromos={content.featuredPromos.map((p) => ({ title: p.title, href: `/promo/${p.id}` }))}
            />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </QueryProvider>
      </body>
    </html>
  );
}
