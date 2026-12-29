"use client";

import { useState } from "react";
import { useAdminStore } from "@/components/AdminStore";
import Modal, { closeModal } from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import ProductImage from "@/components/ProductImage";
import { formatNumber, isLowStock, type Product } from "@/data/demo";
import ProductForm from "./ProductForm";

const unique = (values: string[]) => [...new Set(values)].sort();

export default function ProductsView({
  initialLowOnly,
  initialCategory,
}: {
  initialLowOnly: boolean;
  initialCategory: string;
}) {
  const { products, categories, addProduct, updateProduct, deleteProduct, addCategory } =
    useAdminStore();
  const lowNow = () => new Set(products.filter(isLowStock).map((p) => p.id));

  const [query, setQuery] = useState("");
  const [chosenCategory, setCategory] = useState(initialCategory);
  // Fixed when the filter is switched on, so a row stays put while it is restocked.
  const [lowIds, setLowIds] = useState<Set<string> | null>(() =>
    initialLowOnly ? lowNow() : null,
  );
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [message, setMessage] = useState("");

  // An unknown name, such as an old link to a deleted category, shows all.
  const category = categories.includes(chosenCategory) ? chosenCategory : "";

  const q = query.trim().toLowerCase();
  const matches = products.filter(
    (p) =>
      (!q || `${p.name} ${p.brand}`.toLowerCase().includes(q)) && (!lowIds || lowIds.has(p.id)),
  );
  const rows = category ? matches.filter((p) => p.category === category) : matches;

  function save(values: Omit<Product, "id">) {
    addCategory(values.category);
    if (editing === "new") {
      addProduct(values);
      // Clear filters that could hide the product just added.
      setQuery("");
      setLowIds(null);
      setMessage(`${values.name} added to ${values.category}.`);
    } else if (editing) {
      updateProduct(editing.id, values);
      setMessage(`${values.name} saved.`);
    }
    if (category) setCategory(values.category);
  }

  const actions = (p: Product) => (
    <>
      <button
        type="button"
        onClick={() => setEditing(p)}
        aria-label={`Edit ${p.name}`}
        className="py-1 text-sm font-medium hover:underline"
      >
        Edit
      </button>
      <button
        type="button"
        onClick={() => setDeleting(p)}
        aria-label={`Delete ${p.name}`}
        className="py-1 text-sm font-medium text-crimson-dark hover:underline"
      >
        Delete
      </button>
    </>
  );

  return (
    <>
      <PageHeader title="Products">
        <button type="button" onClick={() => setEditing("new")} className="btn-primary">
          Add product
        </button>
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Product or brand"
          aria-label="Search products"
          className="field w-full sm:w-72"
        />
        <label className="flex h-10 items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={lowIds !== null}
            onChange={(e) => setLowIds(e.target.checked ? lowNow() : null)}
            className="size-4 accent-crimson"
          />
          Low stock only
        </label>
        <p role="status" className="text-sm font-medium text-emerald-800">
          {message}
        </p>
      </div>

      <div className="panel">
        <div
          role="group"
          aria-label="Filter by category"
          className="flex gap-1 overflow-x-auto border-b border-line p-2 lg:flex-wrap"
        >
          {["", ...categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className="h-9 shrink-0 rounded-md px-3 text-sm font-medium text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              {c || "All"}{" "}
              <span className="font-normal tabular-nums">
                {c ? matches.filter((p) => p.category === c).length : matches.length}
              </span>
            </button>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line">
              <tr>
                <th className="th">Product</th>
                <th className="th hidden xl:table-cell">Category</th>
                <th className="th hidden md:table-cell">Listing</th>
                <th className="th hidden text-right sm:table-cell">Price (BDT)</th>
                <th className="th">Stock</th>
                <th className="th">Visible</th>
                <th className="th hidden sm:table-cell">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-paper">
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <ProductImage src={p.image} className="max-sm:hidden" />
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-muted">{p.brand}</p>
                        <div className="mt-1 flex gap-4 sm:hidden">{actions(p)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="td hidden text-muted xl:table-cell">{p.category}</td>
                  <td className="td hidden whitespace-nowrap text-muted md:table-cell">
                    {p.listing}
                  </td>
                  <td className="td hidden text-right tabular-nums sm:table-cell">
                    {formatNumber(p.price)}
                  </td>
                  <td className="td">
                    <input
                      type="number"
                      min={0}
                      max={9999}
                      value={p.stock}
                      aria-label={`Stock for ${p.name}`}
                      onChange={(e) =>
                        updateProduct(p.id, {
                          stock: Math.min(9999, Math.max(0, Math.floor(Number(e.target.value)))),
                        })
                      }
                      onFocus={(e) => e.target.select()}
                      className="field h-9 w-20 tabular-nums"
                    />
                    {isLowStock(p) && (
                      <p className="mt-1 text-xs font-medium text-crimson-dark">
                        {p.stock === 0 ? "Out of stock" : "Low stock"}
                      </p>
                    )}
                  </td>
                  <td className="td">
                    <input
                      type="checkbox"
                      role="switch"
                      checked={p.visible}
                      aria-label={`Show ${p.name} in store`}
                      onChange={(e) => updateProduct(p.id, { visible: e.target.checked })}
                      className="relative block h-6 w-10 cursor-pointer appearance-none rounded-full bg-stone-400 transition-colors before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-white before:transition-transform checked:bg-ink checked:before:translate-x-4"
                    />
                  </td>
                  <td className="td hidden sm:table-cell">
                    <div className="flex justify-end gap-4">{actions(p)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <p className="px-4 py-16 text-center text-sm text-muted">
            {products.length === 0
              ? "No products yet. Add your first product."
              : category && !q && !lowIds
                ? "No products in this category yet."
                : "No products match. Try another search or category."}
          </p>
        )}
      </div>

      {editing && (
        <ProductForm
          product={editing === "new" ? undefined : editing}
          defaultCategory={category}
          categories={categories}
          brands={unique(products.map((p) => p.brand))}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <Modal title="Delete this product?" onClose={() => setDeleting(null)}>
          <div className="mt-5 flex items-center gap-3 text-sm">
            <ProductImage src={deleting.image} />
            <div>
              <p className="font-medium">{deleting.name}</p>
              <p className="text-muted">{deleting.category}</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-muted">
            It will be removed from the product list. Past orders keep their record of it.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={closeModal} className="btn">
              Cancel
            </button>
            <button
              type="button"
              onClick={(e) => {
                deleteProduct(deleting.id);
                setMessage(`${deleting.name} deleted.`);
                closeModal(e);
              }}
              className="btn-primary"
            >
              Delete product
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
