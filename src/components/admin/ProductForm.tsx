"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/slug";

interface CategoryOption {
  id: string;
  name: string;
}

interface ProductFormValues {
  id?: string;
  name: string;
  slug: string;
  description: string;
  priceNaira: number | null;
  stock: number;
  status: "DRAFT" | "ACTIVE";
  paymentEnabled: boolean;
  categoryId: string | null;
  imageUrls: string[];
}

interface ProductFormProps {
  categories: CategoryOption[];
  initialValues?: ProductFormValues;
}

const emptyValues: ProductFormValues = {
  name: "",
  slug: "",
  description: "",
  priceNaira: null,
  stock: 0,
  status: "DRAFT",
  paymentEnabled: true,
  categoryId: null,
  imageUrls: [],
};

export function ProductForm({ categories, initialValues }: ProductFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialValues?.id);
  const [values, setValues] = useState<ProductFormValues>(initialValues ?? emptyValues);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const url = isEdit ? `/api/admin/products/${initialValues!.id}` : "/api/admin/products";
    const method = isEdit ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    setSaving(false);

    if (!response.ok) {
      const json = await response.json().catch(() => null);
      setError(typeof json?.error === "string" ? json.error : "Failed to save product");
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  async function handleDelete() {
    if (!isEdit) return;
    if (!confirm("Delete this product? This cannot be undone.")) return;

    const response = await fetch(`/api/admin/products/${initialValues!.id}`, { method: "DELETE" });

    if (!response.ok) {
      const json = await response.json().catch(() => null);
      setError(typeof json?.error === "string" ? json.error : "Failed to delete product");
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-2xl flex-col gap-4">
      <div>
        <label htmlFor="product-name" className="mb-1 block text-sm font-medium">
          Name
        </label>
        <input
          id="product-name"
          required
          value={values.name}
          onChange={(e) => {
            const name = e.target.value;
            setValues((v) => ({ ...v, name, slug: slugTouched ? v.slug : slugify(name) }));
          }}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="product-slug" className="mb-1 block text-sm font-medium">
          Slug
        </label>
        <input
          id="product-slug"
          required
          value={values.slug}
          onChange={(e) => {
            setSlugTouched(true);
            setValues((v) => ({ ...v, slug: e.target.value }));
          }}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="product-description" className="mb-1 block text-sm font-medium">
          Description
        </label>
        <textarea
          id="product-description"
          required
          rows={4}
          value={values.description}
          onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="product-category" className="mb-1 block text-sm font-medium">
          Category
        </label>
        <select
          id="product-category"
          value={values.categoryId ?? ""}
          onChange={(e) => setValues((v) => ({ ...v, categoryId: e.target.value || null }))}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="">No category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <label className="flex items-center gap-2 rounded-md border border-neutral-300 px-3 py-2 text-sm">
        <input
          type="checkbox"
          aria-label="Enable online payment"
          checked={values.paymentEnabled}
          onChange={(e) => setValues((v) => ({ ...v, paymentEnabled: e.target.checked }))}
        />
        <span>
          Enable online payment
          <span className="block text-xs text-neutral-500">
            On: customer sees a price and can Buy Now / Add to Cart. Off: customer sees &quot;Request a
            Quote&quot; instead.
          </span>
        </span>
      </label>

      {values.paymentEnabled && (
        <div>
          <label htmlFor="product-price" className="mb-1 block text-sm font-medium">
            Price (₦)
          </label>
          <input
            id="product-price"
            type="number"
            min={0}
            step="0.01"
            required={values.paymentEnabled}
            value={values.priceNaira ?? ""}
            onChange={(e) => setValues((v) => ({ ...v, priceNaira: e.target.value ? Number(e.target.value) : null }))}
            className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
      )}

      <div>
        <label htmlFor="product-stock" className="mb-1 block text-sm font-medium">
          Stock
        </label>
        <input
          id="product-stock"
          type="number"
          min={0}
          required
          value={values.stock}
          onChange={(e) => setValues((v) => ({ ...v, stock: Number(e.target.value) }))}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="product-status" className="mb-1 block text-sm font-medium">
          Status
        </label>
        <select
          id="product-status"
          value={values.status}
          onChange={(e) => setValues((v) => ({ ...v, status: e.target.value as "DRAFT" | "ACTIVE" }))}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="DRAFT">Draft (hidden from storefront)</option>
          <option value="ACTIVE">Active (visible on storefront)</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Image URLs</label>
        <div className="flex gap-2">
          <input
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            placeholder="https://..."
            className="flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              if (!imageUrlInput.trim()) return;
              setValues((v) => ({ ...v, imageUrls: [...v.imageUrls, imageUrlInput.trim()] }));
              setImageUrlInput("");
            }}
            className="rounded-md border border-neutral-300 px-3 py-2 text-sm hover:bg-neutral-100"
          >
            Add
          </button>
        </div>
        {values.imageUrls.length > 0 && (
          <ul className="mt-2 flex flex-col gap-1">
            {values.imageUrls.map((url, index) => (
              <li key={index} className="flex items-center justify-between rounded-md bg-neutral-100 px-3 py-1 text-xs">
                <span className="truncate">{url}</span>
                <button
                  type="button"
                  onClick={() => setValues((v) => ({ ...v, imageUrls: v.imageUrls.filter((_, i) => i !== index) }))}
                  className="text-neutral-400 hover:text-red-600"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-1 text-xs text-neutral-400">
          Paste hosted image URLs for now. Direct upload can be added once object storage is configured.
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-60"
        >
          {saving ? "Saving..." : isEdit ? "Save changes" : "Create product"}
        </button>
        {isEdit && (
          <button
            type="button"
            onClick={handleDelete}
            className="text-sm text-red-600 hover:underline"
          >
            Delete product
          </button>
        )}
      </div>
    </form>
  );
}
