'use client'
import { useEffect, useState } from 'react'
import Image from 'next/image'

interface Ad {
  id: string
  title: string
  imageUrl: string
  redirectUrl: string
  position: string
  width: number
  height: number
}

const POSITION_SIZES: Record<string, { w: number; h: number; label: string }> = {
  TOP_LEADERBOARD:    { w: 728, h: 90,  label: '728×90' },
  BELOW_NAV:         { w: 728, h: 90,  label: '728×90' },
  LEFT_SIDEBAR:      { w: 160, h: 600, label: '160×600' },
  RIGHT_SIDEBAR:     { w: 160, h: 600, label: '160×600' },
  BETWEEN_ARTICLES:  { w: 728, h: 90,  label: '728×90' },
  INSIDE_ARTICLE:    { w: 468, h: 60,  label: '468×60' },
  FOOTER_BANNER:     { w: 728, h: 90,  label: '728×90' },
}

export default function AdBanner({ position, className = '' }: { position: string; className?: string }) {
  const [ad, setAd] = useState<Ad | null>(null)
  const [loading, setLoading] = useState(true)
  const size = POSITION_SIZES[position] || { w: 728, h: 90, label: '728×90' }

  useEffect(() => {
    fetch(`/api/advertisements?position=${position}`)
      .then(r => r.json())
      .then(data => {
        if (data.ads?.length > 0) setAd(data.ads[0])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [position])

  async function handleClick() {
    if (!ad) return
    try {
      await fetch(`/api/advertisements/${ad.id}/click`, { method: 'POST' })
    } catch {}
    window.open(ad.redirectUrl, '_blank', 'noopener,noreferrer')
  }

  if (loading) return null
  if (!ad) return null

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <div
        onClick={handleClick}
        className="relative cursor-pointer overflow-hidden rounded shadow-sm hover:opacity-95 transition-opacity border border-gray-100"
        style={{ width: Math.min(size.w, 728), height: size.h }}
        title={ad.title}
      >
        <Image
          src={ad.imageUrl}
          alt={ad.title}
          fill
          className="object-cover"
          unoptimized
        />
        <span className="absolute bottom-0 right-0 text-[8px] bg-black/40 text-white px-1 py-0.5 rounded-tl">Ad</span>
      </div>
    </div>
  )
}
