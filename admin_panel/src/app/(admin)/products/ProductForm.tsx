"use client";

import { useState } from "react";
import Modal, { closeModal } from "@/components/Modal";
import ProductImage from "@/components/ProductImage";
import type { Product } from "@/data/demo";

const LISTINGS = ["Active", "Pre-order", "Upcoming"];
const NEW_CATEGORY = "__new__";
const IMAGE_SIZE = 240;

/** Crops a photo to a small square, so it can be kept in memory as text. */
async function toThumbnail(file: File) {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = IMAGE_SIZE;
  canvas
    .getContext("2d")!
    .drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      IMAGE_SIZE,
      IMAGE_SIZE,
    );
  bitmap.close();
  return canvas.toDataURL("image/webp", 0.85);
}

export default function ProductForm({
  product,
  defaultCategory,
  categories,
  brands,
  onSave,
  onClose,
}: {
  /** Omit to add a new product. */
  product?: Product;
  defaultCategory: string;
  categories: string[];
  brands: string[];
  onSave: (values: Omit<Product, "id">) => void;
  onClose: () => void;
}) {
  const [category, setCategory] = useState(product?.category ?? defaultCategory);
  const [image, setImage] = useState(product?.image ?? "");
  const [imageError, setImageError] = useState("");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const typed = category === NEW_CATEGORY ? text("newCategory") : category;
    onSave({
      name: text("name"),
      // Reuse an existing category when only the capitals differ.
      category: categories.find((c) => c.toLowerCase() === typed.toLowerCase()) ?? typed,
      brand: text("brand"),
      price: Number(data.get("price")),
      stock: Number(data.get("stock")),
      listing: text("listing"),
      visible: data.get("visible") === "on",
      image,
    });
    closeModal(e);
  }

  async function chooseImage(file: File | undefined) {
    if (!file) return;
    try {
      setImage(await toThumbnail(file));
      setImageError("");
    } catch {
      setImageError("This file could not be read. Choose a JPG, PNG or WebP image.");
    }
  }

  // At least one character that is not a space.
  const notBlank = { required: true, pattern: ".*\\S.*", title: "This cannot be blank" };
  const label = "block text-sm font-medium";
  const input = "field mt-1.5 w-full font-normal";

  return (
    <Modal title={product ? "Edit product" : "Add product"} keepOpen onClose={onClose}>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <div>
          <div className="flex items-center gap-4">
            <ProductImage src={image} size={64} />
            <label className="min-w-0 flex-1 text-sm font-medium">
              Photo
              <input
                type="file"
                accept="image/*"
                onChange={(e) => chooseImage(e.target.files?.[0])}
                className="mt-1.5 block w-full text-sm font-normal text-muted file:mr-3 file:h-9 file:cursor-pointer file:rounded-lg file:border file:border-solid file:border-line file:bg-white file:px-3 file:font-medium file:text-ink"
              />
            </label>
          </div>
          <p role="alert" className="mt-2 text-sm text-crimson-dark empty:hidden">
            {imageError}
          </p>
        </div>

        <label className={label}>
          Name
          <input
            name="name"
            defaultValue={product?.name}
            maxLength={120}
            {...notBlank}
            className={input}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>
            Category
            <select
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={input}
            >
              <option value="" disabled>
                Choose a category
              </option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
              <option value={NEW_CATEGORY}>New category…</option>
            </select>
          </label>
          <label className={label}>
            Brand
            <input
              name="brand"
              list="brands"
              defaultValue={product?.brand}
              maxLength={60}
              {...notBlank}
              className={input}
            />
            <datalist id="brands">
              {brands.map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </label>
        </div>

        {category === NEW_CATEGORY && (
          <label className={label}>
            New category name
            <input name="newCategory" autoFocus maxLength={40} {...notBlank} className={input} />
          </label>
        )}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <label className={label}>
            Price (BDT)
            <input
              name="price"
              type="number"
              min={1}
              max={9999999}
              required
              defaultValue={product?.price}
              className={input}
            />
          </label>
          <label className={label}>
            Stock
            <input
              name="stock"
              type="number"
              min={0}
              max={9999}
              required
              defaultValue={product?.stock ?? 0}
              className={input}
            />
          </label>
          <label className={label}>
            Listing
            <select name="listing" defaultValue={product?.listing} className={input}>
              {LISTINGS.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            name="visible"
            type="checkbox"
            defaultChecked={product?.visible ?? true}
            className="size-4 accent-crimson"
          />
          Visible in store
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={closeModal} className="btn">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {product ? "Save changes" : "Add product"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
