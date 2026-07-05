import type { Metadata } from "next";
import "./globals.css";
import { QueryProvider } from "@/app/(customer-facing)/components/query-provider";
import { Header } from "../components/header";
import { Footer } from "../components/footer";
import { getSiteConfig } from "@/app/(customer-facing)/lib/site-config";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: { default: config.companyName, template: `%s | ${config.companyName}` },
    description: `${config.companyName} — healthy meals delivered.`,
  };
}

// Customer-facing pages are data-driven; render on demand (no build-time DB).
export const dynamic = "force-dynamic";

// Root layout for the customer-facing module (self-contained).
export default async function CustomerFacingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const config = await getSiteConfig();

  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <div className="flex min-h-screen flex-col">
            <Header
              companyName={config.companyName}
              logo={config.logo}
              navigations={config.navigations}
            />
            <main className="flex-1">{children}</main>
            <Footer
              companyName={config.companyName}
              logo={config.logo}
              footerLinks={config.footerLinks}
              footerText={config.footerText}
            />
          </div>
        </QueryProvider>
      </body>
    </html>
  );
}
