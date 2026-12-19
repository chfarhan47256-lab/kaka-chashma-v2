/**
 * Seed script for sample products.
 * Run with: npx tsx scripts/seed.ts
 * Requires SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_URL in .env.local
 */

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceKey) {
  console.error("Missing Supabase environment variables");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

const sampleProducts = [
  {
    name: "Classic Aviator Gold",
    slug: "classic-aviator-gold",
    description:
      "Timeless aviator sunglasses with gold-tone metal frames and gradient lenses. Lightweight construction for all-day comfort. UV400 protection.",
    short_description: "Iconic pilot-inspired frames in gold tone.",
    sku: "KC-AV-001",
    category_slug: "aviator",
    regular_price: 4500,
    sale_price: 3599,
    stock_quantity: 25,
    is_featured: true,
    is_new_arrival: false,
    colors: ["Gold", "Silver"],
    specifications: {
      frame_material: "Metal",
      lens_type: "Gradient",
      uv_protection: "UV400",
      frame_width: "140mm",
      lens_width: "58mm",
    },
  },
  {
    name: "Modern Wayfarer Black",
    slug: "modern-wayfarer-black",
    description:
      "Updated take on the classic wayfarer shape. Matte black acetate frames with polarized lenses. Perfect for everyday wear.",
    short_description: "Matte black wayfarers with polarized lenses.",
    sku: "KC-WF-001",
    category_slug: "wayfarer",
    regular_price: 3800,
    sale_price: null,
    stock_quantity: 40,
    is_featured: true,
    is_new_arrival: false,
    colors: ["Black", "Tortoise"],
    specifications: {
      frame_material: "Acetate",
      lens_type: "Polarized",
      uv_protection: "UV400",
      frame_width: "142mm",
      lens_width: "50mm",
    },
  },
  {
    name: "Vintage Round Tortoise",
    slug: "vintage-round-tortoise",
    description:
      "Round frames in warm tortoise shell pattern. Retro-inspired design with modern lens technology. A statement piece for any wardrobe.",
    short_description: "Classic round frames in tortoise shell.",
    sku: "KC-RD-001",
    category_slug: "round",
    regular_price: 4200,
    sale_price: 3360,
    stock_quantity: 18,
    is_featured: true,
    is_new_arrival: false,
    colors: ["Tortoise", "Black"],
    specifications: {
      frame_material: "Acetate",
      lens_type: "Solid",
      uv_protection: "UV400",
      frame_width: "138mm",
      lens_width: "48mm",
    },
  },
  {
    name: "Slim Rectangle Silver",
    slug: "slim-rectangle-silver",
    description:
      "Minimalist rectangular frames in polished silver. Sleek and contemporary, ideal for a refined look.",
    short_description: "Sleek rectangular frames in silver.",
    sku: "KC-RC-001",
    category_slug: "rectangle",
    regular_price: 3500,
    sale_price: null,
    stock_quantity: 30,
    is_featured: true,
    is_new_arrival: false,
    colors: ["Silver", "Black"],
    specifications: {
      frame_material: "Metal",
      lens_type: "Solid",
      uv_protection: "UV400",
      frame_width: "140mm",
      lens_width: "55mm",
    },
  },
  {
    name: "Polarized Aviator Blue",
    slug: "polarized-aviator-blue",
    description:
      "Bold blue mirrored lenses on classic aviator frames. Maximum glare reduction with polarized technology.",
    short_description: "Blue mirrored aviators with polarization.",
    sku: "KC-AV-002",
    category_slug: "aviator",
    regular_price: 5200,
    sale_price: null,
    stock_quantity: 15,
    is_featured: false,
    is_new_arrival: true,
    colors: ["Blue Mirror", "Green Mirror"],
    specifications: {
      frame_material: "Metal",
      lens_type: "Polarized Mirror",
      uv_protection: "UV400",
      frame_width: "142mm",
      lens_width: "58mm",
    },
  },
  {
    name: "Matte Wayfarer Olive",
    slug: "matte-wayfarer-olive",
    description:
      "Unique olive green matte finish on a classic wayfarer silhouette. Stand out with understated color.",
    short_description: "Olive matte wayfarers for a unique look.",
    sku: "KC-WF-002",
    category_slug: "wayfarer",
    regular_price: 4100,
    sale_price: 3690,
    stock_quantity: 12,
    is_featured: false,
    is_new_arrival: true,
    colors: ["Olive", "Charcoal"],
    specifications: {
      frame_material: "Acetate",
      lens_type: "Solid",
      uv_protection: "UV400",
      frame_width: "140mm",
      lens_width: "50mm",
    },
  },
  {
    name: "Minimal Round Clear",
    slug: "minimal-round-clear",
    description:
      "Ultra-light clear acetate round frames. Transparent design that works with any style.",
    short_description: "Clear acetate round frames.",
    sku: "KC-RD-002",
    category_slug: "round",
    regular_price: 3900,
    sale_price: null,
    stock_quantity: 22,
    is_featured: false,
    is_new_arrival: true,
    colors: ["Clear", "Smoke"],
    specifications: {
      frame_material: "Acetate",
      lens_type: "Solid",
      uv_protection: "UV400",
      frame_width: "136mm",
      lens_width: "47mm",
    },
  },
  {
    name: "Bold Rectangle Black",
    slug: "bold-rectangle-black",
    description:
      "Thick black acetate rectangular frames for a bold, fashion-forward statement.",
    short_description: "Bold black rectangular frames.",
    sku: "KC-RC-002",
    category_slug: "rectangle",
    regular_price: 3700,
    sale_price: null,
    stock_quantity: 20,
    is_featured: false,
    is_new_arrival: true,
    colors: ["Black"],
    specifications: {
      frame_material: "Acetate",
      lens_type: "Solid",
      uv_protection: "UV400",
      frame_width: "144mm",
      lens_width: "54mm",
    },
  },
];

async function seed() {
  console.log("Fetching categories...");
  const { data: categories, error: catError } = await supabase
    .from("product_categories")
    .select("id, slug");

  if (catError || !categories) {
    console.error("Failed to fetch categories. Run the migration first.");
    process.exit(1);
  }

  const catMap = new Map(categories.map((c) => [c.slug, c.id]));

  console.log("Seeding products...");
  for (const p of sampleProducts) {
    const categoryId = catMap.get(p.category_slug);
    if (!categoryId) {
      console.warn(`Category not found: ${p.category_slug}`);
      continue;
    }

    const { data: existing } = await supabase
      .from("products")
      .select("id")
      .eq("slug", p.slug)
      .single();

    if (existing) {
      console.log(`  Skipping (exists): ${p.name}`);
      continue;
    }

    const { error } = await supabase.from("products").insert({
      name: p.name,
      slug: p.slug,
      description: p.description,
      short_description: p.short_description,
      sku: p.sku,
      category_id: categoryId,
      regular_price: p.regular_price,
      sale_price: p.sale_price,
      stock_quantity: p.stock_quantity,
      is_featured: p.is_featured,
      is_new_arrival: p.is_new_arrival,
      colors: p.colors,
      specifications: p.specifications,
      is_active: true,
    });

    if (error) {
      console.error(`  Error seeding ${p.name}:`, error.message);
    } else {
      console.log(`  ✓ ${p.name}`);
    }
  }

  console.log("Done!");
}

seed();
