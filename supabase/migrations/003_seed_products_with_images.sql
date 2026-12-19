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
