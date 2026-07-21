export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\u0900-\u097Fa-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80)
}

export function timeAgo(date: Date | string | null | undefined): string {
  if (!date) return ''
  const d = new Date(date)
  if (isNaN(d.getTime())) return ''
  const diff = Date.now() - d.getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (mins < 1) return 'अभी'
  if (mins < 60) return `${mins} मिनट पहले`
  if (hours < 24) return `${hours} घंटे पहले`
  if (days < 7) return `${days} दिन पहले`
  if (days < 30) return `${Math.floor(days / 7)} हफ्ते पहले`
  if (days < 365) return `${Math.floor(days / 30)} महीने पहले`
  return `${Math.floor(days / 365)} साल पहले`
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return ''
  const d = new Date(date)
  if (isNaN(d.getTime())) return ''
  return d.toLocaleDateString('hi-IN', { year: 'numeric', month: 'long', day: 'numeric' })
}

export function truncate(text: string, maxLen: number): string {
  if (!text) return ''
  if (text.length <= maxLen) return text
  return text.slice(0, maxLen) + '...'
}

export function readTime(html: string): number {
  const text = html.replace(/<[^>]+>/g, '')
  const words = text.trim().split(/\s+/).length
  return Math.max(1, Math.ceil(words / 200))
}

export const STATUS_COLORS: Record<string, string> = {
  PUBLISHED: 'bg-green-100 text-green-800',
  DRAFT:     'bg-gray-100 text-gray-600',
  REVIEW:    'bg-yellow-100 text-yellow-800',
  SCHEDULED: 'bg-blue-100 text-blue-800',
  ARCHIVED:  'bg-red-100 text-red-700',
}

export const LANGUAGE_LABELS: Record<string, string> = {
  HINDI:    'हिंदी',
  GUJARATI: 'ગુજરાતી',
  ENGLISH:  'English',
}

export const FONTS = [
  { id: 'noto-devanagari', name: 'Noto Sans Devanagari', lang: 'Hindi' },
  { id: 'noto-serif-devanagari', name: 'Noto Serif Devanagari', lang: 'Hindi' },
  { id: 'hind', name: 'Hind', lang: 'Hindi' },
  { id: 'noto-gujarati', name: 'Noto Sans Gujarati', lang: 'Gujarati' },
  { id: 'hind-vadodara', name: 'Hind Vadodara', lang: 'Gujarati' },
  { id: 'baloo-bhai', name: 'Baloo Bhai 2', lang: 'Gujarati' },
  { id: 'inter', name: 'Inter', lang: 'English' },
  { id: 'roboto', name: 'Roboto', lang: 'English' },
  { id: 'merriweather', name: 'Merriweather', lang: 'English' },
  { id: 'lora', name: 'Lora', lang: 'English' },
]
