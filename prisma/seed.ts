// @ts-nocheck
import bcrypt from 'bcryptjs'

let db: any
try {
  const { PrismaClient } = require('@prisma/client')
  db = new PrismaClient()
} catch(e) {
  console.error('Could not load Prisma client. Run: npx prisma generate')
  process.exit(1)
}

async function main() {
  console.log('\n🌱 Seeding The Kesari Times database...\n')

  // Super Admin from env
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@thekesaritimes.com'
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@2025'
  const adminName = process.env.ADMIN_NAME || 'Super Admin'

  const existing = await db.user.findUnique({ where: { email: adminEmail } })
  if (!existing) {
    const hashed = await bcrypt.hash(adminPassword, 12)
    await db.user.create({ data: { name: adminName, email: adminEmail, password: hashed, role: 'SUPER_ADMIN' } })
    console.log(`✅ Super Admin: ${adminEmail} / ${adminPassword}`)
  } else {
    console.log(`ℹ️  Super Admin already exists: ${adminEmail}`)
  }

  // Demo editor
  const editorExists = await db.user.findUnique({ where: { email: 'editor@thekesaritimes.com' } })
  if (!editorExists) {
    const hashed = await bcrypt.hash('Editor@2025', 12)
    await db.user.create({ data: { name: 'Rajesh Kumar', email: 'editor@thekesaritimes.com', password: hashed, role: 'ADMIN' } })
    console.log('✅ Editor: editor@thekesaritimes.com / Editor@2025')
  }

  // Demo reader
  const readerExists = await db.user.findUnique({ where: { email: 'reader@example.com' } })
  if (!readerExists) {
    const hashed = await bcrypt.hash('Reader@2025', 12)
    await db.user.create({ data: { name: 'Amit Sharma', email: 'reader@example.com', password: hashed, role: 'READER' } })
    console.log('✅ Reader: reader@example.com / Reader@2025')
  }

  // Categories with full tree
  const catDefs = [
    { name: 'राष्ट्रीय', slug: 'rashtriya', color: '#FF6B00', icon: '🇮🇳', subs: ['राजनीति', 'चुनाव', 'सरकार', 'रक्षा', 'कानून', 'पर्यावरण'] },
    { name: 'अंतर्राष्ट्रीय', slug: 'antarrashtriya', color: '#000080', icon: '🌍', subs: ['एशिया', 'यूरोप', 'अमेरिका', 'मध्य-पूर्व', 'अफ्रीका'] },
    { name: 'खेल', slug: 'khel', color: '#138808', icon: '🏏', subs: ['क्रिकेट', 'फुटबॉल', 'ओलंपिक', 'कुश्ती', 'हॉकी'] },
    { name: 'मनोरंजन', slug: 'manoranjan', color: '#7B2D8B', icon: '🎬', subs: ['बॉलीवुड', 'हॉलीवुड', 'OTT', 'टेलीविज़न', 'संगीत'] },
    { name: 'बिज़नेस', slug: 'business', color: '#B8860B', icon: '💼', subs: ['शेयर बाज़ार', 'स्टार्टअप', 'रियल एस्टेट', 'ऑटो', 'बैंकिंग'] },
    { name: 'टेक्नोलॉजी', slug: 'technology', color: '#006B6B', icon: '📱', subs: ['AI', 'स्मार्टफोन', 'साइबर सुरक्षा', 'अंतरिक्ष', 'गेमिंग'] },
    { name: 'स्वास्थ्य', slug: 'swasthya', color: '#0F6E56', icon: '🏥', subs: ['फिटनेस', 'आयुर्वेद', 'मानसिक स्वास्थ्य', 'पोषण'] },
    { name: 'शिक्षा', slug: 'shiksha', color: '#3C3489', icon: '📚', subs: ['स्कूल', 'कॉलेज', 'परीक्षाएं', 'स्कॉलरशिप'] },
    { name: 'ज्योतिष', slug: 'jyotish', color: '#854F0B', icon: '⭐', subs: ['राशिफल', 'वास्तु', 'ग्रह', 'पंचांग'] },
    { name: 'लाइफस्टाइल', slug: 'lifestyle', color: '#C62828', icon: '☕', subs: ['फैशन', 'ट्रैवल', 'फूड', 'रिश्ते'] },
  ]

  for (let i = 0; i < catDefs.length; i++) {
    const c = catDefs[i]
    let parent = await db.category.findUnique({ where: { slug: c.slug } })
    if (!parent) {
      parent = await db.category.create({ data: { name: c.name, slug: c.slug, color: c.color, icon: c.icon, order: i } })
    }
    for (let j = 0; j < c.subs.length; j++) {
      const subSlug = c.slug + '-' + c.subs[j].toLowerCase().replace(/\s+/g,'-').replace(/[^\u0900-\u097Fa-z0-9-]/g,'')
      const subExists = await db.category.findUnique({ where: { slug: subSlug } })
      if (!subExists) {
        await db.category.create({ data: { name: c.subs[j], slug: subSlug, color: c.color, parentId: parent.id, order: j } })
      }
    }
  }
  console.log('✅ Categories with subcategories seeded')

  // Football sub-subcategories
  const football = await db.category.findFirst({ where: { name: 'फुटबॉल' } })
  if (football) {
    for (const sub of ['Premier League', 'FIFA World Cup', 'La Liga', 'ISL']) {
      const slug = 'football-' + sub.toLowerCase().replace(/\s+/g,'-')
      const exists = await db.category.findUnique({ where: { slug } })
      if (!exists) await db.category.create({ data: { name: sub, slug, color: '#138808', parentId: football.id, order: 0 } })
    }
  }
  console.log('✅ Football sub-subcategories seeded')

  // Tags
  for (const name of ['Breaking','Trending','Exclusive','Politics','Cricket','Technology','Education','Bollywood','Budget2025','Monsoon','Election','Economy','AI','Health']) {
    const slug = name.toLowerCase().replace(/\s+/g,'-')
    await db.tag.upsert({ where: { slug }, update: {}, create: { name, slug } })
  }
  console.log('✅ Tags seeded')

  // Breaking news
  const bnCount = await db.breakingNews.count()
  if (bnCount === 0) {
    for (const text of [
      'प्रधानमंत्री मोदी ने किसानों के लिए ₹2 लाख करोड़ की नई योजना की घोषणा की',
      'भारत ने पाकिस्तान को टेस्ट सीरीज़ में 3-0 से हराया — ऐतिहासिक जीत',
      'ISRO का चंद्रयान-4 मिशन सफलतापूर्वक लॉन्च, अगले 40 दिनों में चाँद पर',
      'देश की GDP ग्रोथ रेट 8.2% — IMF ने की सराहना',
    ]) {
      await db.breakingNews.create({ data: { text, isActive: true, order: await db.breakingNews.count() } })
    }
    console.log('✅ Breaking news seeded')
  }

  // Site settings
  const defaults = {
    siteName: 'The Kesari Times', tagline: 'आपकी पसंद का दैनिक...',
    siteUrl: 'https://thekesaritimes.com', contactEmail: 'contact@thekesaritimes.com',
    defaultLanguage: 'HINDI', defaultFont: 'Noto Sans Devanagari',
    twitterHandle: '@thekesaritimes', facebookPage: 'thekesaritimes',
  }
  for (const [key, value] of Object.entries(defaults)) {
    await db.siteSettings.upsert({ where: { key }, update: {}, create: { key, value } })
  }
  console.log('✅ Site settings seeded')

  // Sample advertisement
  const adCount = await db.advertisement.count()
  if (adCount === 0) {
    await db.advertisement.create({
      data: {
        title: 'Sample Leaderboard Ad', imageUrl: 'https://via.placeholder.com/728x90/FF9933/FFFFFF?text=The+Kesari+Times+Advertisement',
        redirectUrl: 'https://thekesaritimes.com', position: 'TOP_LEADERBOARD',
        width: 728, height: 90, priority: 10, status: 'ACTIVE',
      }
    })
    console.log('✅ Sample advertisement seeded')
  }

  console.log('\n🎉 Database seeded successfully!\n')
  console.log('━'.repeat(50))
  console.log('Super Admin:', adminEmail, '/', adminPassword)
  console.log('Editor:     editor@thekesaritimes.com / Editor@2025')
  console.log('Reader:     reader@example.com / Reader@2025')
  console.log('━'.repeat(50))
}

main().catch(e => { console.error(e); process.exit(1) }).finally(() => db?.$disconnect())
