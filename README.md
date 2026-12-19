# KAKA CHASHMA

**Premium Sunglasses E-Commerce Platform**

> SEE THE WORLD DIFFERENTLY.

Production-quality single-vendor e-commerce for premium sunglasses (Pakistan, PKR).

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS |
| UI | Custom premium design system + Radix UI |
| Backend | Next.js API Routes & Server Components |
| Database | Supabase PostgreSQL + Row Level Security |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| Email | Resend |
| Payments | COD + JazzCash + Easypaisa + Card (adapter architecture) |
| State | Zustand (cart, wishlist) |
| Hosting | Vercel |

## Quick Start

```bash
cd kaka-chashma-v2
npm install
cp .env.example .env.local
# Fill Supabase + optional Resend / payment keys
```

1. **Supabase**: Create project → run `supabase/migrations/001_initial_schema.sql` in SQL Editor
2. **Storage**: Create public bucket named `products`
3. **Seed**: `npx tsx scripts/seed.ts`
4. **Admin**: Register a user, then:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'your@email.com';
   ```
5. **Run**: `npm run dev` → http://localhost:3000

## Features

### Storefront
- Premium homepage (hero, categories, featured, promo, new arrivals, brand story, reviews, newsletter)
- Shop with filters (category, sort, stock) + pagination
- Product detail (gallery, zoom, colors, qty, add to cart / buy now)
- Cart (Zustand + persist, free shipping threshold)
- Checkout (guest + registered, Pakistan provinces, COD + online methods)
- Order confirmation + guest order tracking
- Wishlist (local persist)
- Coupon validation API
- Auth: login, register, forgot password
- Account page (profile, orders)
- About, Contact, FAQ
- Shipping / Return / Privacy / Terms policies
- SEO: robots.txt, sitemap, metadata

### Admin Dashboard (`/admin`)
- Role-protected layout + middleware
- Dashboard (revenue, orders, products, customers, low stock, recent orders)
- Products CRUD (create, edit, soft-delete, flags)
- Categories (create, activate/deactivate)
- Orders (list, filter, detail, status lifecycle, courier/tracking)
- Stock restore on cancel
- Printable invoice
- Customers list
- Coupons (create, activate/deactivate)
- Reviews moderation (approve/unapprove/delete)
- Store settings (announcement, contact, shipping rates)
- Image upload API (Supabase Storage)

### Payments
- COD — fully working
- JazzCash adapter (sandbox structure; needs merchant credentials)
- Easypaisa adapter (sandbox structure; needs merchant credentials)
- Card placeholder (integrate Stripe/PayFast when ready)
- Server-side price recalculation & stock checks

### Email
- Order confirmation (customer)
- New order notification (admin)
- Status update emails
- Graceful no-op when RESEND_API_KEY missing

## Project Structure

```
src/
├── app/
│   ├── admin/          # Protected admin dashboard
│   ├── api/            # Orders, admin, coupons, reviews, newsletter, upload
│   ├── shop/ product/ cart/ checkout/ account/ wishlist/
│   └── [policy pages]
├── components/         # layout, home, product, admin, ui
├── lib/                # supabase, products, payments, email, utils
├── store/              # cart + wishlist (Zustand)
└── types/
supabase/migrations/    # Full schema + RLS + seeds
scripts/seed.ts
```

## Environment Variables

See `.env.example` for the full list:
- NEXT_PUBLIC_SUPABASE_URL / ANON_KEY / SERVICE_ROLE_KEY
- NEXT_PUBLIC_SITE_URL
- RESEND_API_KEY / EMAIL_FROM / ADMIN_EMAIL
- JAZZCASH_* / EASYPAISA_* / PAYMENT_GATEWAY_* (optional)

## Deployment (Vercel)

1. Push to GitHub
2. Import in Vercel
3. Add all environment variables
4. Deploy

Ensure Supabase Auth redirect URLs include your production domain.

## Brand

- Name: KAKA CHASHMA
- Tagline: SEE THE WORLD DIFFERENTLY.
- Palette: Black #0A0A0A, Cream, Beige, Gold #C9A962
- Fonts: Cormorant Garamond, Playfair Display, Inter

## License

Proprietary — KAKA CHASHMA
