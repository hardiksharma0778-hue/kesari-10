import { MetadataRoute } from 'next'
let db: any
try { const p = require('@/lib/db'); db = p.db } catch {}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thekesaritimes.com'
  const posts = await db?.post.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true }, orderBy: { publishedAt: 'desc' }, take: 1000 }) || []
  const categories = await db?.category.findMany({ select: { slug: true, updatedAt: true } }) || []
  return [
    { url: siteUrl, lastModified: new Date(), changeFrequency: 'hourly', priority: 1 },
    { url: `${siteUrl}/search`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.5 },
    ...posts.map((p: any) => ({ url: `${siteUrl}/article/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly' as const, priority: 0.8 })),
    ...categories.map((c: any) => ({ url: `${siteUrl}/category/${c.slug}`, lastModified: c.updatedAt, changeFrequency: 'daily' as const, priority: 0.6 })),
  ]
}
