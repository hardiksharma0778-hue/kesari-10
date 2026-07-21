# The Kesari Times — Production CMS v4.0

A complete, production-ready Indian digital news portal — similar to Times of India, India Today, NDTV.

## Tech Stack
- **Framework**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS
- **Editor**: TipTap v2 (rich text with 12+ extensions)
- **Database**: MySQL (production) / SQLite (local dev via DATABASE_URL override)
- **ORM**: Prisma
- **Auth**: JWT + HttpOnly cookies + bcrypt (custom, no NextAuth dependency)
- **Images**: Next.js Image Optimization

## Quick Start (Local Dev with SQLite)

```bash
# 1. Install
npm install --legacy-peer-deps

# 2. Use SQLite for local dev (already set in .env.local)
# DATABASE_URL="file:./dev.db"

# 3. Push schema
PRISMA_ENGINES_CHECKSUM_IGNORE_MISSING=1 npx prisma db push

# 4. Seed database
npx prisma db seed

# 5. Run
npm run dev
# → http://localhost:3000
```

## Production Setup (MySQL on Vercel + Hostinger)

```bash
# 1. Create MySQL database on Hostinger
#    Database: kesari_news | User: kesari_user | Password: <strong password>

# 2. Set environment variables on Vercel:
DATABASE_URL="mysql://kesari_user:password@your-hostinger-host:3306/kesari_news"
NEXTAUTH_SECRET="generate-with: openssl rand -base64 32"
ADMIN_EMAIL="admin@thekesaritimes.com"
ADMIN_PASSWORD="YourStrongPassword@2025"
ADMIN_NAME="Super Admin"

# 3. Deploy to Vercel
#    - Connect GitHub repo
#    - Add env variables
#    - Deploy

# 4. Run seed after deployment
npx prisma db seed
```

## Demo Accounts (after seeding)
| Role | Email | Password | Access |
|------|-------|----------|--------|
| Super Admin | admin@thekesaritimes.com | Admin@2025 | Full admin + create admins |
| Editor | editor@thekesaritimes.com | Editor@2025 | Admin panel (no user management) |
| Reader | reader@example.com | Reader@2025 | Public site + comment |

## Authentication Flow
- **Single login page**: `/login` (no separate admin login)
- READER → redirected to `/` (homepage)
- ADMIN / SUPER_ADMIN → redirected to `/admin/dashboard`
- No admin link visible to public users
- HttpOnly JWT cookies, 7-day session, stored in DB

## Features Complete

### Public Portal
- ✅ Homepage with hero, side stories, latest feed, trending, categories
- ✅ Article page with rich HTML content, like/save/share, related posts
- ✅ Category pages with subcategory navigation, pagination
- ✅ Live search with instant dropdown results (posts, categories, tags)
- ✅ Search results page
- ✅ Saved articles page (logged-in users)
- ✅ User profile with edit, password change
- ✅ Comment with replies, edit own, delete own
- ✅ Sitemap.xml + robots.txt

### Advertisement System
- ✅ 7 ad positions: TOP_LEADERBOARD, BELOW_NAV, LEFT_SIDEBAR, RIGHT_SIDEBAR, BETWEEN_ARTICLES, INSIDE_ARTICLE, FOOTER_BANNER
- ✅ Click tracking with redirect
- ✅ Impression tracking
- ✅ Priority ordering
- ✅ Date-based scheduling (start/end dates)
- ✅ Active/Paused/Draft status
- ✅ CTR calculation

### Admin CMS
- ✅ Dashboard with real stats (no fake data)
- ✅ TipTap rich text editor (headings, bold, italic, underline, lists, blockquote, code blocks, tables, images, YouTube, links, text color, highlight, font family)
- ✅ Post CRUD with multilingual support (Hindi/Gujarati/English)
- ✅ Font selection per article (10 fonts)
- ✅ Category tree (unlimited depth, subcategories, sub-subcategories)
- ✅ Tag management
- ✅ Comment moderation (approve/reject/delete/pin/block user)
- ✅ User management (block/unblock/mute/reset password)
- ✅ Create Admin (Super Admin only, immediate, no approval)
- ✅ Role management: READER → ADMIN → SUPER_ADMIN
- ✅ Breaking news ticker management with live preview
- ✅ Advertisement management with performance metrics
- ✅ Site settings

### Database Schema (MySQL)
- User, Session, Category (self-referencing tree), Tag, Post, PostTag
- Comment (with replies via parentId), BreakingNews
- **Advertisement** (NEW: position, status, clicks, impressions, priority, dates)
- SavedPost, PostLike, SiteSettings

## Environment Variables
```env
DATABASE_URL="mysql://user:pass@host:3306/dbname"
NEXTAUTH_SECRET="your-32-char-secret"
ADMIN_EMAIL="admin@thekesaritimes.com"
ADMIN_PASSWORD="Admin@2025"
ADMIN_NAME="Super Admin"
NEXT_PUBLIC_SITE_URL="https://thekesaritimes.com"
```

## Project Structure
```
src/
├── app/
│   ├── (auth)/login, register       # Auth pages
│   ├── (public)/                    # Public portal
│   │   ├── page.tsx                 # Homepage
│   │   ├── article/[slug]/          # Article page
│   │   ├── category/[slug]/         # Category page
│   │   ├── search/                  # Search results
│   │   ├── saved/                   # Saved articles
│   │   └── profile/                 # User profile
│   ├── admin/                       # Admin CMS
│   │   ├── dashboard/               # Stats & overview
│   │   ├── posts/ + create + edit   # Article management
│   │   ├── categories/              # Tree category manager
│   │   ├── tags/                    # Tag management
│   │   ├── comments/                # Comment moderation
│   │   ├── users/                   # User management
│   │   ├── advertisements/          # Ad management (NEW)
│   │   ├── breaking-news/           # Breaking ticker
│   │   └── settings/                # Site settings
│   └── api/                         # REST API routes
│       ├── auth/ (login/register/logout/me)
│       ├── posts/ + [id]/ + like/ + save/
│       ├── categories/ + [id]/
│       ├── tags/ + [id]/
│       ├── comments/ + [id]/
│       ├── users/ + [id]/ + create-admin/
│       ├── advertisements/ + [id]/ + click/
│       ├── breaking-news/ + [id]/
│       ├── search/
│       ├── settings/
│       └── admin/stats/
├── components/
│   ├── layout/ PublicHeader, PublicFooter
│   ├── editor/ TipTapEditor
│   ├── admin/ AdminTopbar, PostForm, PostsTable, CategoriesManager,
│   │         TagsManager, CommentsManager, UsersManager, AdsManager,
│   │         BreakingNewsManager, SettingsForm
│   └── public/ ArticleComments, ArticleActions, AdBanner, ProfileForm
├── lib/ db.ts, auth.ts, utils.ts
└── middleware.ts
```
