import type { Metadata } from 'next';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

import '@/app/(customer-facing)/styles/globals.css';
import { QueryProvider } from '@/app/(customer-facing)/components/query-provider';
import { Header } from '@/app/(customer-facing)/components/header';
import { Footer } from '@/app/(customer-facing)/components/footer';
import { ContactWA } from '@/app/(customer-facing)/components/contact-whatsapp';
import { getSiteConfig } from '@/app/(customer-facing)/api/customer/site-config/server';
import { getAdminConfig } from '@/app/(customer-facing)/api/customer/admin-config/server';
import { routing } from '@/app/(customer-facing)/i18n/routing';
import { resolveSiteConfig } from '@/app/(customer-facing)/lib/i18n';
import { env } from '@/app/(customer-facing)/lib/env';
import { localeAlternates } from '@/app/(customer-facing)/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const config = await getSiteConfig();
  const resolved = resolveSiteConfig(
    {
      companyName: config.companyName,
      footerText: config.footerText,
      navigations: config.navigations as unknown,
      footerLinks: config.footerLinks as unknown,
    },
    config.translations,
    locale,
    config.defaultLanguage,
  );
  const companyName = resolved.companyName ?? config.companyName;
  return {
    metadataBase: new URL(env.appUrl()),
    title: { default: companyName, template: `%s | ${companyName}` },
    description: `${companyName} — healthy meals delivered.`,
    alternates: {
      canonical: locale === config.defaultLanguage ? '/' : `/${locale}`,
      languages: localeAlternates('/', config.languages, config.defaultLanguage),
    },
    openGraph: {
      type: 'website',
      siteName: companyName,
      locale,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  const config = await getSiteConfig();
  const { contactWhatsapp } = await getAdminConfig();
  const messages = await getMessages();

  const resolved = resolveSiteConfig(
    {
      companyName: config.companyName,
      footerText: config.footerText,
      navigations: config.navigations as unknown,
      footerLinks: config.footerLinks as unknown,
    },
    config.translations,
    locale,
    config.defaultLanguage,
  );

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <QueryProvider>
            <div className='flex min-h-screen flex-col'>
              <Header
                companyName={resolved.companyName ?? config.companyName}
                logo={config.logo}
                navigations={
                  (resolved.navigations as never) ?? config.navigations
                }
                locales={config.languages}
                currentLocale={locale}
                defaultLocale={config.defaultLanguage}
              />
              <main className='flex-1'>{children}</main>
              <Footer
                companyName={resolved.companyName ?? config.companyName}
                logo={config.logo}
                footerLinks={
                  (resolved.footerLinks as never) ?? config.footerLinks
                }
                footerText={resolved.footerText ?? config.footerText}
              />
              {contactWhatsapp && <ContactWA contactWA={contactWhatsapp} />}
            </div>
          </QueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
