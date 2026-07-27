import type { Metadata } from 'next';
import '@/app/(customer-facing)/styles/globals.css';
import { QueryProvider } from '@/app/(customer-facing)/components/query-provider';
import { Header } from '@/app/(customer-facing)/components/header';
import { Footer } from '@/app/(customer-facing)/components/footer';
import { getSiteConfig } from '@/app/(customer-facing)/api/services/server.site-config';
import { ContactWA } from '../components/contact-whatsapp';

export async function generateMetadata(): Promise<Metadata> {
  const { companyName } = await getSiteConfig();
  return {
    title: { default: companyName, template: `%s | ${companyName}` },
    description: `${companyName} — healthy meals delivered.`,
  };
}

// Root layout for the customer-facing module (self-contained).
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const config = await getSiteConfig();
  console.log("config", config)

  return (
    <html lang='en'>
      <body>
        <QueryProvider>
          <div className='flex min-h-screen flex-col'>
            <Header
              companyName={config.companyName}
              logo={config.logo}
              navigations={config.navigations}
            />
            <main className='flex-1'>{children}</main>
            <Footer
              companyName={config.companyName}
              logo={config.logo}
              footerLinks={config.footerLinks}
              footerText={config.footerText}
            />
            {config.contactWhatsapp && (
              <ContactWA contactWA={config.contactWhatsapp} />
            )}
          </div>
        </QueryProvider>
      </body>
    </html>
  );
}
