-- =====================================================
-- SIMPLE SEED — paste entire file into Supabase SQL Editor and RUN
-- Creates categories (if missing), 8 products, and product images
-- =====================================================

-- Categories
INSERT INTO product_categories (name, slug, description, sort_order, is_active)
VALUES
  ('Aviator Sunglasses', 'aviator', 'Timeless pilot-inspired frames', 1, true),
  ('Wayfarer Sunglasses', 'wayfarer', 'Iconic angular silhouettes', 2, true),
  ('Round Sunglasses', 'round', 'Classic circular elegance', 3, true),
  ('Rectangle Sunglasses', 'rectangle', 'Modern geometric precision', 4, true)
ON CONFLICT (slug) DO NOTHING;

-- Clear old seed products (optional safe cleanup by SKU) then insert
DELETE FROM product_images WHERE product_id IN (SELECT id FROM products WHERE sku LIKE 'KC-%');
DELETE FROM products WHERE sku LIKE 'KC-%';

-- Insert products using category subselects
INSERT INTO products (
  name, slug, description, short_description, sku, category_id,
  regular_price, sale_price, stock_quantity, is_active, is_featured, is_new_arrival,
  colors, specifications, average_rating, review_count
) VALUES
(
  'Classic Aviator Gold', 'classic-aviator-gold',
  'Timeless aviator sunglasses with gold-tone metal frames and gradient lenses. UV400 protection.',
  'Iconic pilot-inspired frames in gold tone.',
  'KC-AV-001',
  (SELECT id FROM product_categories WHERE slug = 'aviator' LIMIT 1),
  4500, 3599, 25, true, true, false,
  ARRAY['Gold','Silver'],
  '{"frame_material":"Metal","lens_type":"Gradient","uv_protection":"UV400"}'::jsonb,
  4.8, 12
),
(
  'Modern Wayfarer Black', 'modern-wayfarer-black',
  'Matte black acetate wayfarers with polarized lenses.',
  'Matte black wayfarers with polarized lenses.',
  'KC-WF-001',
  (SELECT id FROM product_categories WHERE slug = 'wayfarer' LIMIT 1),
  3800, NULL, 40, true, true, false,
  ARRAY['Black','Tortoise'],
  '{"frame_material":"Acetate","lens_type":"Polarized","uv_protection":"UV400"}'::jsonb,
  4.6, 8
),
(
  'Vintage Round Tortoise', 'vintage-round-tortoise',
  'Round frames in warm tortoise shell pattern.',
  'Classic round frames in tortoise shell.',
  'KC-RD-001',
  (SELECT id FROM product_categories WHERE slug = 'round' LIMIT 1),
  4200, 3360, 18, true, true, false,
  ARRAY['Tortoise','Black'],
  '{"frame_material":"Acetate","lens_type":"Solid","uv_protection":"UV400"}'::jsonb,
  4.9, 15
),
(
  'Slim Rectangle Silver', 'slim-rectangle-silver',
  'Minimalist rectangular frames in polished silver.',
  'Sleek rectangular frames in silver.',
  'KC-RC-001',
  (SELECT id FROM product_categories WHERE slug = 'rectangle' LIMIT 1),
  3500, NULL, 30, true, true, false,
  ARRAY['Silver','Black'],
  '{"frame_material":"Metal","lens_type":"Solid","uv_protection":"UV400"}'::jsonb,
  4.5, 6
),
(
  'Polarized Aviator Blue', 'polarized-aviator-blue',
  'Blue mirrored aviators with polarization.',
  'Blue mirrored aviators with polarization.',
  'KC-AV-002',
  (SELECT id FROM product_categories WHERE slug = 'aviator' LIMIT 1),
  5200, NULL, 15, true, false, true,
  ARRAY['Blue Mirror','Green Mirror'],
  '{"frame_material":"Metal","lens_type":"Polarized Mirror","uv_protection":"UV400"}'::jsonb,
  4.7, 4
),
(
  'Matte Wayfarer Olive', 'matte-wayfarer-olive',
  'Olive green matte wayfarer.',
  'Olive matte wayfarers for a unique look.',
  'KC-WF-002',
  (SELECT id FROM product_categories WHERE slug = 'wayfarer' LIMIT 1),
  4100, 3690, 12, true, false, true,
  ARRAY['Olive','Charcoal'],
  '{"frame_material":"Acetate","lens_type":"Solid","uv_protection":"UV400"}'::jsonb,
  4.4, 3
),
(
  'Minimal Round Clear', 'minimal-round-clear',
  'Clear acetate round frames.',
  'Clear acetate round frames.',
  'KC-RD-002',
  (SELECT id FROM product_categories WHERE slug = 'round' LIMIT 1),
  3900, NULL, 22, true, false, true,
  ARRAY['Clear','Smoke'],
  '{"frame_material":"Acetate","lens_type":"Solid","uv_protection":"UV400"}'::jsonb,
  4.3, 2
),
(
  'Bold Rectangle Black', 'bold-rectangle-black',
  'Bold black rectangular frames.',
  'Bold black rectangular frames.',
  'KC-RC-002',
  (SELECT id FROM product_categories WHERE slug = 'rectangle' LIMIT 1),
  3700, NULL, 20, true, false, true,
  ARRAY['Black'],
  '{"frame_material":"Acetate","lens_type":"Solid","uv_protection":"UV400"}'::jsonb,
  4.6, 5
);

-- Product images (linked by SKU)
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80', name, 0, true
FROM products WHERE sku = 'KC-AV-001';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&q=80', name, 1, false
FROM products WHERE sku = 'KC-AV-001';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1577803645773-f96470509666?w=800&q=80', name, 0, true
FROM products WHERE sku = 'KC-WF-001';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=800&q=80', name, 1, false
FROM products WHERE sku = 'KC-WF-001';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1509695507497-903c140c2431?w=800&q=80', name, 0, true
FROM products WHERE sku = 'KC-RD-001';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1625591340248-6d2897ac100f?w=800&q=80', name, 1, false
FROM products WHERE sku = 'KC-RD-001';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1584030373081-f37b7bb4fa8e?w=800&q=80', name, 0, true
FROM products WHERE sku = 'KC-RC-001';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1574258495973-f010dfbb81cf?w=800&q=80', name, 1, false
FROM products WHERE sku = 'KC-RC-001';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&q=80', name, 0, true
FROM products WHERE sku = 'KC-AV-002';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1577803645773-f96470509666?w=800&q=80', name, 0, true
FROM products WHERE sku = 'KC-WF-002';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1509695507497-903c140c2431?w=800&q=80', name, 0, true
FROM products WHERE sku = 'KC-RD-002';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1574258495973-f010dfbb81cf?w=800&q=80', name, 0, true
FROM products WHERE sku = 'KC-RC-002';

-- Verify
SELECT 'products' AS table_name, COUNT(*)::text AS rows FROM products
UNION ALL
SELECT 'product_images', COUNT(*)::text FROM product_images;
