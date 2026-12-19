-- =====================================================
-- FIX: Infinite recursion in RLS policies for profiles
-- Run this in Supabase SQL Editor if you already applied 001
-- =====================================================

-- 1. Helper function that bypasses RLS (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- 2. Drop all policies that cause recursion or depend on the old pattern
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

DROP POLICY IF EXISTS "Admins can manage products" ON products;
DROP POLICY IF EXISTS "Anyone can view active products" ON products;

DROP POLICY IF EXISTS "Admins can manage categories" ON product_categories;
DROP POLICY IF EXISTS "Anyone can view active categories" ON product_categories;

DROP POLICY IF EXISTS "Admins can manage product images" ON product_images;
DROP POLICY IF EXISTS "Anyone can view product images" ON product_images;

DROP POLICY IF EXISTS "Admins can manage all orders" ON orders;
DROP POLICY IF EXISTS "Users can view own orders" ON orders;
DROP POLICY IF EXISTS "Users can create orders" ON orders;

DROP POLICY IF EXISTS "Admins can manage reviews" ON reviews;
DROP POLICY IF EXISTS "Anyone can view approved reviews" ON reviews;
DROP POLICY IF EXISTS "Users can create reviews" ON reviews;
DROP POLICY IF EXISTS "Users can update own reviews" ON reviews;

DROP POLICY IF EXISTS "Admins can manage shipping" ON shipping_settings;
DROP POLICY IF EXISTS "Anyone can view shipping settings" ON shipping_settings;

DROP POLICY IF EXISTS "Admins can manage store settings" ON store_settings;
DROP POLICY IF EXISTS "Anyone can view store settings" ON store_settings;

DROP POLICY IF EXISTS "Users can manage own addresses" ON addresses;
DROP POLICY IF EXISTS "Users can manage own wishlist" ON wishlists;
DROP POLICY IF EXISTS "Users can manage own wishlist items" ON wishlist_items;
DROP POLICY IF EXISTS "Anyone can subscribe" ON newsletter_subscribers;

-- Coupons / payments / returns may not have had explicit policies; ensure clean slate
DROP POLICY IF EXISTS "Admins can manage coupons" ON coupons;
DROP POLICY IF EXISTS "Anyone can read active coupons" ON coupons;
DROP POLICY IF EXISTS "Admins can manage payments" ON payments;
DROP POLICY IF EXISTS "Users can view own payments" ON payments;
DROP POLICY IF EXISTS "Admins can manage return requests" ON return_requests;
DROP POLICY IF EXISTS "Users can manage own return requests" ON return_requests;
DROP POLICY IF EXISTS "Admins can manage order items" ON order_items;
DROP POLICY IF EXISTS "Users can view own order items" ON order_items;

-- 3. Recreate policies using is_admin() — no recursion

-- PROFILES
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- PRODUCTS (public read active; admin full access)
CREATE POLICY "Anyone can view active products"
  ON products FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Admins can insert products"
  ON products FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update products"
  ON products FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admins can delete products"
  ON products FOR DELETE
  USING (public.is_admin());

-- CATEGORIES
CREATE POLICY "Anyone can view active categories"
  ON product_categories FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Admins can insert categories"
  ON product_categories FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update categories"
  ON product_categories FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admins can delete categories"
  ON product_categories FOR DELETE
  USING (public.is_admin());

-- PRODUCT IMAGES
CREATE POLICY "Anyone can view product images"
  ON product_images FOR SELECT
  USING (TRUE);

CREATE POLICY "Admins can insert product images"
  ON product_images FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update product images"
  ON product_images FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admins can delete product images"
  ON product_images FOR DELETE
  USING (public.is_admin());

-- ORDERS
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can create orders"
  ON orders FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL OR public.is_admin());

CREATE POLICY "Admins can update orders"
  ON orders FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admins can delete orders"
  ON orders FOR DELETE
  USING (public.is_admin());

-- ORDER ITEMS
CREATE POLICY "Users can view own order items"
  ON order_items FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can insert order items"
  ON order_items FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "Admins can manage order items"
  ON order_items FOR ALL
  USING (public.is_admin());

-- ADDRESSES
CREATE POLICY "Users can manage own addresses"
  ON addresses FOR ALL
  USING (auth.uid() = user_id OR public.is_admin());

-- WISHLISTS
CREATE POLICY "Users can manage own wishlist"
  ON wishlists FOR ALL
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can manage own wishlist items"
  ON wishlist_items FOR ALL
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM wishlists w
      WHERE w.id = wishlist_id AND w.user_id = auth.uid()
    )
  );

-- REVIEWS
CREATE POLICY "Anyone can view approved reviews"
  ON reviews FOR SELECT
  USING (is_approved = TRUE OR public.is_admin() OR auth.uid() = user_id);

CREATE POLICY "Users can create reviews"
  ON reviews FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reviews"
  ON reviews FOR UPDATE
  USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Admins can delete reviews"
  ON reviews FOR DELETE
  USING (public.is_admin());

-- COUPONS
CREATE POLICY "Anyone can read active coupons"
  ON coupons FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Admins can manage coupons"
  ON coupons FOR ALL
  USING (public.is_admin());

-- PAYMENTS
CREATE POLICY "Users can view related payments"
  ON payments FOR SELECT
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage payments"
  ON payments FOR ALL
  USING (public.is_admin());

CREATE POLICY "System can insert payments"
  ON payments FOR INSERT
  WITH CHECK (TRUE);

-- RETURN REQUESTS
CREATE POLICY "Users can manage own return requests"
  ON return_requests FOR ALL
  USING (auth.uid() = user_id OR public.is_admin());

-- SHIPPING & STORE SETTINGS
CREATE POLICY "Anyone can view shipping settings"
  ON shipping_settings FOR SELECT
  USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Admins can manage shipping"
  ON shipping_settings FOR ALL
  USING (public.is_admin());

CREATE POLICY "Anyone can view store settings"
  ON store_settings FOR SELECT
  USING (TRUE);

CREATE POLICY "Admins can manage store settings"
  ON store_settings FOR ALL
  USING (public.is_admin());

-- NEWSLETTER
CREATE POLICY "Anyone can subscribe"
  ON newsletter_subscribers FOR INSERT
  WITH CHECK (TRUE);

CREATE POLICY "Admins can manage subscribers"
  ON newsletter_subscribers FOR ALL
  USING (public.is_admin());
-- =====================================================
-- SEED: Categories (if missing) + Products + Images
-- Safe to run multiple times (skips existing SKUs)
-- =====================================================

-- Ensure categories exist
INSERT INTO product_categories (name, slug, description, sort_order, is_active)
VALUES
  ('Aviator Sunglasses', 'aviator', 'Timeless pilot-inspired frames with classic appeal', 1, true),
  ('Wayfarer Sunglasses', 'wayfarer', 'Iconic angular silhouettes for everyday style', 2, true),
  ('Round Sunglasses', 'round', 'Classic circular elegance with modern refinement', 3, true),
  ('Rectangle Sunglasses', 'rectangle', 'Modern geometric precision for contemporary looks', 4, true)
ON CONFLICT (slug) DO NOTHING;

-- Ensure shipping settings
INSERT INTO shipping_settings (name, description, base_charge, free_shipping_threshold, is_active)
SELECT 'Standard Delivery', 'Delivery within 3-7 business days across Pakistan', 250.00, 5000.00, true
WHERE NOT EXISTS (SELECT 1 FROM shipping_settings LIMIT 1);

-- Ensure store settings
INSERT INTO store_settings (key, value)
VALUES
  ('store_name', '"KAKA CHASHMA"'),
  ('currency', '"PKR"'),
  ('announcement_bar', '{"enabled": true, "message": "Free shipping on orders over Rs. 5,000"}'),
  ('contact_email', '"hello@kakachashma.com"'),
  ('contact_phone', '"+92 300 1234567"')
ON CONFLICT (key) DO NOTHING;

-- Insert products (skip if SKU already exists)
DO $$
DECLARE
  cat_aviator UUID;
  cat_wayfarer UUID;
  cat_round UUID;
  cat_rectangle UUID;
  pid UUID;
BEGIN
  SELECT id INTO cat_aviator FROM product_categories WHERE slug = 'aviator' LIMIT 1;
  SELECT id INTO cat_wayfarer FROM product_categories WHERE slug = 'wayfarer' LIMIT 1;
  SELECT id INTO cat_round FROM product_categories WHERE slug = 'round' LIMIT 1;
  SELECT id INTO cat_rectangle FROM product_categories WHERE slug = 'rectangle' LIMIT 1;

  -- 1. Classic Aviator Gold
  IF NOT EXISTS (SELECT 1 FROM products WHERE sku = 'KC-AV-001') THEN
    INSERT INTO products (name, slug, description, short_description, sku, category_id, regular_price, sale_price, stock_quantity, is_active, is_featured, is_new_arrival, colors, specifications, average_rating, review_count)
    VALUES (
      'Classic Aviator Gold', 'classic-aviator-gold',
      'Timeless aviator sunglasses with gold-tone metal frames and gradient lenses. Lightweight construction for all-day comfort. UV400 protection.',
      'Iconic pilot-inspired frames in gold tone.',
      'KC-AV-001', cat_aviator, 4500, 3599, 25, true, true, false,
      ARRAY['Gold', 'Silver'],
      '{"frame_material":"Metal","lens_type":"Gradient","uv_protection":"UV400","frame_width":"140mm","lens_width":"58mm"}'::jsonb,
      4.8, 12
    ) RETURNING id INTO pid;
    INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary) VALUES
      (pid, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80', 'Classic Aviator Gold front', 0, true),
      (pid, 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&q=80', 'Classic Aviator Gold side', 1, false);
  END IF;

  -- 2. Modern Wayfarer Black
  IF NOT EXISTS (SELECT 1 FROM products WHERE sku = 'KC-WF-001') THEN
    INSERT INTO products (name, slug, description, short_description, sku, category_id, regular_price, sale_price, stock_quantity, is_active, is_featured, is_new_arrival, colors, specifications, average_rating, review_count)
    VALUES (
      'Modern Wayfarer Black', 'modern-wayfarer-black',
      'Updated take on the classic wayfarer shape. Matte black acetate frames with polarized lenses. Perfect for everyday wear.',
      'Matte black wayfarers with polarized lenses.',
      'KC-WF-001', cat_wayfarer, 3800, NULL, 40, true, true, false,
      ARRAY['Black', 'Tortoise'],
      '{"frame_material":"Acetate","lens_type":"Polarized","uv_protection":"UV400","frame_width":"142mm","lens_width":"50mm"}'::jsonb,
      4.6, 8
    ) RETURNING id INTO pid;
    INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary) VALUES
      (pid, 'https://images.unsplash.com/photo-1577803645773-f96470509666?w=800&q=80', 'Modern Wayfarer Black front', 0, true),
      (pid, 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=800&q=80', 'Modern Wayfarer Black lifestyle', 1, false);
  END IF;

  -- 3. Vintage Round Tortoise
  IF NOT EXISTS (SELECT 1 FROM products WHERE sku = 'KC-RD-001') THEN
    INSERT INTO products (name, slug, description, short_description, sku, category_id, regular_price, sale_price, stock_quantity, is_active, is_featured, is_new_arrival, colors, specifications, average_rating, review_count)
    VALUES (
      'Vintage Round Tortoise', 'vintage-round-tortoise',
      'Round frames in warm tortoise shell pattern. Retro-inspired design with modern lens technology.',
      'Classic round frames in tortoise shell.',
      'KC-RD-001', cat_round, 4200, 3360, 18, true, true, false,
      ARRAY['Tortoise', 'Black'],
      '{"frame_material":"Acetate","lens_type":"Solid","uv_protection":"UV400","frame_width":"138mm","lens_width":"48mm"}'::jsonb,
      4.9, 15
    ) RETURNING id INTO pid;
    INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary) VALUES
      (pid, 'https://images.unsplash.com/photo-1509695507497-903c140c2431?w=800&q=80', 'Vintage Round Tortoise front', 0, true),
      (pid, 'https://images.unsplash.com/photo-1625591340248-6d2897ac100f?w=800&q=80', 'Vintage Round Tortoise detail', 1, false);
  END IF;

  -- 4. Slim Rectangle Silver
  IF NOT EXISTS (SELECT 1 FROM products WHERE sku = 'KC-RC-001') THEN
    INSERT INTO products (name, slug, description, short_description, sku, category_id, regular_price, sale_price, stock_quantity, is_active, is_featured, is_new_arrival, colors, specifications, average_rating, review_count)
    VALUES (
      'Slim Rectangle Silver', 'slim-rectangle-silver',
      'Minimalist rectangular frames in polished silver. Sleek and contemporary.',
      'Sleek rectangular frames in silver.',
      'KC-RC-001', cat_rectangle, 3500, NULL, 30, true, true, false,
      ARRAY['Silver', 'Black'],
      '{"frame_material":"Metal","lens_type":"Solid","uv_protection":"UV400","frame_width":"140mm","lens_width":"55mm"}'::jsonb,
      4.5, 6
    ) RETURNING id INTO pid;
    INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary) VALUES
      (pid, 'https://images.unsplash.com/photo-1584030373081-f37b7bb4fa8e?w=800&q=80', 'Slim Rectangle Silver front', 0, true),
      (pid, 'https://images.unsplash.com/photo-1574258495973-f010dfbb81cf?w=800&q=80', 'Slim Rectangle Silver angle', 1, false);
  END IF;

  -- 5. Polarized Aviator Blue
  IF NOT EXISTS (SELECT 1 FROM products WHERE sku = 'KC-AV-002') THEN
    INSERT INTO products (name, slug, description, short_description, sku, category_id, regular_price, sale_price, stock_quantity, is_active, is_featured, is_new_arrival, colors, specifications, average_rating, review_count)
    VALUES (
      'Polarized Aviator Blue', 'polarized-aviator-blue',
      'Bold blue mirrored lenses on classic aviator frames. Maximum glare reduction.',
      'Blue mirrored aviators with polarization.',
      'KC-AV-002', cat_aviator, 5200, NULL, 15, true, false, true,
      ARRAY['Blue Mirror', 'Green Mirror'],
      '{"frame_material":"Metal","lens_type":"Polarized Mirror","uv_protection":"UV400","frame_width":"142mm","lens_width":"58mm"}'::jsonb,
      4.7, 4
    ) RETURNING id INTO pid;
    INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary) VALUES
      (pid, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80', 'Polarized Aviator Blue', 0, true);
  END IF;

  -- 6. Matte Wayfarer Olive
  IF NOT EXISTS (SELECT 1 FROM products WHERE sku = 'KC-WF-002') THEN
    INSERT INTO products (name, slug, description, short_description, sku, category_id, regular_price, sale_price, stock_quantity, is_active, is_featured, is_new_arrival, colors, specifications, average_rating, review_count)
    VALUES (
      'Matte Wayfarer Olive', 'matte-wayfarer-olive',
      'Unique olive green matte finish on a classic wayfarer silhouette.',
      'Olive matte wayfarers for a unique look.',
      'KC-WF-002', cat_wayfarer, 4100, 3690, 12, true, false, true,
      ARRAY['Olive', 'Charcoal'],
      '{"frame_material":"Acetate","lens_type":"Solid","uv_protection":"UV400","frame_width":"140mm","lens_width":"50mm"}'::jsonb,
      4.4, 3
    ) RETURNING id INTO pid;
    INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary) VALUES
      (pid, 'https://images.unsplash.com/photo-1577803645773-f96470509666?w=800&q=80', 'Matte Wayfarer Olive', 0, true);
  END IF;

  -- 7. Minimal Round Clear
  IF NOT EXISTS (SELECT 1 FROM products WHERE sku = 'KC-RD-002') THEN
    INSERT INTO products (name, slug, description, short_description, sku, category_id, regular_price, sale_price, stock_quantity, is_active, is_featured, is_new_arrival, colors, specifications, average_rating, review_count)
    VALUES (
      'Minimal Round Clear', 'minimal-round-clear',
      'Ultra-light clear acetate round frames. Transparent design that works with any style.',
      'Clear acetate round frames.',
      'KC-RD-002', cat_round, 3900, NULL, 22, true, false, true,
      ARRAY['Clear', 'Smoke'],
      '{"frame_material":"Acetate","lens_type":"Solid","uv_protection":"UV400","frame_width":"136mm","lens_width":"47mm"}'::jsonb,
      4.3, 2
    ) RETURNING id INTO pid;
    INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary) VALUES
      (pid, 'https://images.unsplash.com/photo-1509695507497-903c140c2431?w=800&q=80', 'Minimal Round Clear', 0, true);
  END IF;

  -- 8. Bold Rectangle Black
  IF NOT EXISTS (SELECT 1 FROM products WHERE sku = 'KC-RC-002') THEN
    INSERT INTO products (name, slug, description, short_description, sku, category_id, regular_price, sale_price, stock_quantity, is_active, is_featured, is_new_arrival, colors, specifications, average_rating, review_count)
    VALUES (
      'Bold Rectangle Black', 'bold-rectangle-black',
      'Thick black acetate rectangular frames for a bold, fashion-forward statement.',
      'Bold black rectangular frames.',
      'KC-RC-002', cat_rectangle, 3700, NULL, 20, true, false, true,
      ARRAY['Black'],
      '{"frame_material":"Acetate","lens_type":"Solid","uv_protection":"UV400","frame_width":"144mm","lens_width":"54mm"}'::jsonb,
      4.6, 5
    ) RETURNING id INTO pid;
    INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary) VALUES
      (pid, 'https://images.unsplash.com/photo-1574258495973-f010dfbb81cf?w=800&q=80', 'Bold Rectangle Black', 0, true);
  END IF;
END $$;
