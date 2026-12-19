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
