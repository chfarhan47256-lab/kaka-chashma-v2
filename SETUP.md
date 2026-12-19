# KAKA CHASHMA — Setup Checklist (Fix Errors)

Follow these steps **in order**. Most errors come from skipping Supabase setup.

---

## 1. Environment

```bash
cd kaka-chashma-v2
npm install
cp .env.example .env.local
```

Edit `.env.local` with your real Supabase values:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Find keys in Supabase → **Project Settings → API**.

---

## 2. Database (SQL Editor — run in order)

Open Supabase → **SQL Editor** and run each file completely:

### A. Schema (if not already run)
File: `supabase/migrations/001_initial_schema.sql`

### B. Fix RLS recursion (REQUIRED if you saw "infinite recursion")
File: `supabase/migrations/002_fix_rls_recursion.sql`

### C. Seed products + images (REQUIRED for shop to show products)
File: `supabase/migrations/003_seed_products_with_images.sql`

After step C you should see 8 products with Unsplash images.

---

## 3. Storage (for admin image uploads later)

Supabase → **Storage** → New bucket:

- Name: `products`
- Public: **Yes**

---

## 4. Admin user

1. Run the app and register at http://localhost:3000/register  
2. In SQL Editor:

```sql
UPDATE profiles SET role = 'admin' WHERE email = 'YOUR_EMAIL@example.com';
```

---

## 5. Start

```bash
npm run dev
```

Open http://localhost:3000

- Home → Featured / New Arrivals should show products with photos  
- /shop → full catalog  
- /admin → dashboard (after step 4)

---

## Common errors

| Error | Fix |
|-------|-----|
| infinite recursion in policy profiles | Run `002_fix_rls_recursion.sql` |
| Empty shop / no products | Run `003_seed_products_with_images.sql` |
| Missing env / Invalid API key | Check `.env.local` URL and keys |
| Images not loading | `next.config.ts` allows `images.unsplash.com` — restart `npm run dev` |
| Can't access /admin | Set `role = 'admin'` on your profile |

---

## Verify data in Supabase

Table Editor → `products` should have rows.  
Table Editor → `product_images` should have image URLs.
