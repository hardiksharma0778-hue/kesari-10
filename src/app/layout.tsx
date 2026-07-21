import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'The Kesari Times — आपकी पसंद का दैनिक', template: '%s | The Kesari Times' },
  description: 'भारत का विश्वसनीय हिंदी समाचार पोर्टल। सत्य, तेज़, निष्पक्ष।',
  keywords: 'the kesari times, kesari times, hindi news, india news, breaking news, हिंदी खबरें',
  authors: [{ name: 'The Kesari Times' }],
  openGraph: { type: 'website', locale: 'hi_IN', siteName: 'The Kesari Times', images: ['/images/kesari-logo.png'] },
  twitter: { card: 'summary_large_image', site: '@thekesaritimes' },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true } },
  icons: { icon: '/images/kesari-logo.png', apple: '/images/kesari-logo.png' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
      </head>
      <body className="antialiased">
        {children}
        <Toaster position="top-center" toastOptions={{ duration: 3000, style: { borderRadius: '12px', fontFamily: 'Inter, sans-serif', fontSize: '14px' } }}/>
      </body>
    </html>
  )
}
