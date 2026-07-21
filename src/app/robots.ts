import { MetadataRoute } from 'next'
export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thekesaritimes.com'
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/admin/', '/api/', '/login', '/register'] },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
