import type { MetadataRoute } from 'next'
import { env } from './(customer-facing)/lib/env'
 
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/courier/', '/api/', '/_next/'],
    },
    sitemap: `${env.appUrl()}/sitemap.xml`,
  }
}