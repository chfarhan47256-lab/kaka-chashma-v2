"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import type { ProductCategory } from "@/types";

interface ProductFormData {
  id?: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  sku: string;
  category_id: string;
  regular_price: string;
  sale_price: string;
  stock_quantity: string;
  low_stock_threshold: string;
  is_active: boolean;
  is_featured: boolean;
  is_new_arrival: boolean;
  colors: string;
  specifications: string;
}

interface ProductFormProps {
  categories: ProductCategory[];
  initialData?: Partial<ProductFormData>;
  mode: "create" | "edit";
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductForm({ categories, initialData, mode }: ProductFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<ProductFormData>({
    name: initialData?.name || "",
    slug: initialData?.slug || "",
    description: initialData?.description || "",
    short_description: initialData?.short_description || "",
    sku: initialData?.sku || "",
    category_id: initialData?.category_id || "",
    regular_price: initialData?.regular_price || "",
    sale_price: initialData?.sale_price || "",
    stock_quantity: initialData?.stock_quantity || "0",
    low_stock_threshold: initialData?.low_stock_threshold || "5",
    is_active: initialData?.is_active ?? true,
    is_featured: initialData?.is_featured ?? false,
    is_new_arrival: initialData?.is_new_arrival ?? false,
    colors: initialData?.colors || "",
    specifications: initialData?.specifications || "{}",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      setForm((prev) => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
      if (name === "name" && mode === "create") {
        setForm((prev) => ({ ...prev, slug: slugify(value) }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let specs = {};
      try {
        specs = JSON.parse(form.specifications || "{}");
      } catch {
        toast.error("Specifications must be valid JSON");
        setLoading(false);
        return;
      }

      const payload = {
        name: form.name,
        slug: form.slug,
        description: form.description || null,
        short_description: form.short_description || null,
        sku: form.sku,
        category_id: form.category_id || null,
        regular_price: parseFloat(form.regular_price),
        sale_price: form.sale_price ? parseFloat(form.sale_price) : null,
        stock_quantity: parseInt(form.stock_quantity, 10),
        low_stock_threshold: parseInt(form.low_stock_threshold, 10),
        is_active: form.is_active,
        is_featured: form.is_featured,
        is_new_arrival: form.is_new_arrival,
        colors: form.colors
          ? form.colors.split(",").map((c) => c.trim()).filter(Boolean)
          : [],
        specifications: specs,
      };

      const url =
        mode === "create"
          ? "/api/admin/products"
          : `/api/admin/products/${initialData?.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save product");

      toast.success(mode === "create" ? "Product created" : "Product updated");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!initialData?.id) return;
    if (!confirm("Are you sure you want to delete this product?")) return;

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${initialData.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete");
      }
      toast.success("Product deleted");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
      {/* Basic Info */}
      <section className="bg-white border border-border p-6 space-y-4">
        <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black">
          Basic Information
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="name">Product Name *</Label>
            <Input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="slug">Slug *</Label>
            <Input
              id="slug"
              name="slug"
              value={form.slug}
              onChange={handleChange}
              required
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="sku">SKU *</Label>
            <Input
              id="sku"
              name="sku"
              value={form.sku}
              onChange={handleChange}
              required
              className="mt-1.5"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="short_description">Short Description</Label>
            <Input
              id="short_description"
              name="short_description"
              value={form.short_description}
              onChange={handleChange}
              className="mt-1.5"
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="description">Full Description</Label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={5}
              className="mt-1.5 w-full border border-border bg-white px-4 py-3 text-sm focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold"
            />
          </div>
          <div>
            <Label htmlFor="category_id">Category</Label>
            <select
              id="category_id"
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              className="mt-1.5 flex h-11 w-full border border-border bg-white px-4 text-sm focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="colors">Colors (comma-separated)</Label>
            <Input
              id="colors"
              name="colors"
              value={form.colors}
              onChange={handleChange}
              placeholder="Black, Gold, Tortoise"
              className="mt-1.5"
            />
          </div>
        </div>
      </section>

      {/* Pricing & Stock */}
      <section className="bg-white border border-border p-6 space-y-4">
        <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black">
          Pricing & Inventory
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label htmlFor="regular_price">Regular Price (PKR) *</Label>
            <Input
              id="regular_price"
              name="regular_price"
              type="number"
              min="0"
              step="1"
              value={form.regular_price}
              onChange={handleChange}
              required
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="sale_price">Sale Price (PKR)</Label>
            <Input
              id="sale_price"
              name="sale_price"
              type="number"
              min="0"
              step="1"
              value={form.sale_price}
              onChange={handleChange}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="stock_quantity">Stock Quantity *</Label>
            <Input
              id="stock_quantity"
              name="stock_quantity"
              type="number"
              min="0"
              value={form.stock_quantity}
              onChange={handleChange}
              required
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="low_stock_threshold">Low Stock Alert</Label>
            <Input
              id="low_stock_threshold"
              name="low_stock_threshold"
              type="number"
              min="0"
              value={form.low_stock_threshold}
              onChange={handleChange}
              className="mt-1.5"
            />
          </div>
        </div>
      </section>

      {/* Specs */}
      <section className="bg-white border border-border p-6 space-y-4">
        <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black">
          Specifications (JSON)
        </h2>
        <textarea
          name="specifications"
          value={form.specifications}
          onChange={handleChange}
          rows={4}
          className="w-full border border-border bg-white px-4 py-3 text-sm font-mono focus:border-brand-gold focus:outline-none focus:ring-1 focus:ring-brand-gold"
          placeholder='{"frame_material": "Metal", "uv_protection": "UV400"}'
        />
      </section>

      {/* Flags */}
      <section className="bg-white border border-border p-6 space-y-4">
        <h2 className="text-xs font-medium uppercase tracking-widest text-brand-black">
          Visibility
        </h2>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
              className="h-4 w-4"
            />
            <span className="text-sm">Active</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="is_featured"
              checked={form.is_featured}
              onChange={handleChange}
              className="h-4 w-4"
            />
            <span className="text-sm">Featured</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="is_new_arrival"
              checked={form.is_new_arrival}
              onChange={handleChange}
              className="h-4 w-4"
            />
            <span className="text-sm">New Arrival</span>
          </label>
        </div>
      </section>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : mode === "create"
              ? "Create Product"
              : "Update Product"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </Button>
        {mode === "edit" && (
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
            className="ml-auto"
          >
            Delete
          </Button>
        )}
      </div>
    </form>
  );
}
