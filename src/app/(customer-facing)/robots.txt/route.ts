import { env } from '@/app/(customer-facing)/lib/env';

export function GET() {
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin/',
    'Disallow: /courier/',
    'Disallow: /api/',
    'Disallow: /_next/',
    '',
    `Sitemap: ${env.appUrl()}/sitemap.xml`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain' },
  });
}
