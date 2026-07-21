import Link from 'next/link'
import Image from 'next/image'

export default function PublicFooter() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Image src="/images/kesari-logo.png" alt="The Kesari Times" width={200} height={40} className="h-10 w-auto mb-4 brightness-0 invert"/>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              भारत का विश्वसनीय हिंदी समाचार पोर्टल। सत्य, तेज़, निष्पक्ष।
            </p>
            <div className="flex gap-3">
              {['Facebook','Twitter','YouTube','Instagram'].map(s => (
                <a key={s} href="#" className="w-8 h-8 bg-white/10 hover:bg-orange-500 rounded-full flex items-center justify-center text-xs transition-colors" title={s}>
                  {s[0]}
                </a>
              ))}
            </div>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-bold text-orange-400 mb-4 text-sm uppercase tracking-wide">कंपनी</h4>
            {[
              { label: 'हमारे बारे में', href: '/about' },
              { label: 'Contact Us', href: '/contact' },
              { label: 'Advertise With Us', href: '/advertise' },
              { label: 'Careers', href: '/careers' },
              { label: 'Press Release', href: '/press' },
            ].map(item => (
              <Link key={item.href} href={item.href} className="block text-gray-400 hover:text-orange-400 text-sm mb-2 transition-colors">{item.label}</Link>
            ))}
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-bold text-orange-400 mb-4 text-sm uppercase tracking-wide">कानूनी</h4>
            {[
              { label: 'Privacy Policy', href: '/privacy' },
              { label: 'Terms of Service', href: '/terms' },
              { label: 'Cookie Policy', href: '/cookies' },
              { label: 'Disclaimer', href: '/disclaimer' },
            ].map(item => (
              <Link key={item.href} href={item.href} className="block text-gray-400 hover:text-orange-400 text-sm mb-2 transition-colors">{item.label}</Link>
            ))}
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-bold text-orange-400 mb-4 text-sm uppercase tracking-wide">समाचार</h4>
            {['राष्ट्रीय','अंतर्राष्ट्रीय','राजनीति','खेल','मनोरंजन','बिज़नेस','टेक्नोलॉजी','स्वास्थ्य'].map(cat => (
              <Link key={cat} href={`/category/${cat}`} className="block text-gray-400 hover:text-orange-400 text-sm mb-1.5 transition-colors">{cat}</Link>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-sm">© {new Date().getFullYear()} The Kesari Times. All rights reserved.</p>
          <div className="flex gap-1">
            <span className="w-8 h-1.5 rounded-full bg-orange-500"/>
            <span className="w-8 h-1.5 rounded-full bg-white"/>
            <span className="w-8 h-1.5 rounded-full bg-green-500"/>
          </div>
          <p className="text-gray-500 text-sm">Made in India 🇮🇳</p>
        </div>
      </div>
    </footer>
  )
}
