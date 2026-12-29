"use client";

import Link from "next/link";
import { useState } from "react";
import { useAdminStore } from "@/components/AdminStore";
import Modal, { closeModal } from "@/components/Modal";
import PageHeader from "@/components/PageHeader";
import { formatNumber } from "@/data/demo";

type Dialog = { type: "add" } | { type: "edit" | "delete"; name: string };

const countLabel = (n: number) => `${n} ${n === 1 ? "product" : "products"}`;

export default function CategoriesView() {
  const { categories, products, addCategory, renameCategory, deleteCategory } = useAdminStore();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [message, setMessage] = useState("");

  const inCategory = (name: string) => products.filter((p) => p.category === name);

  return (
    <>
      <PageHeader title="Categories">
        <button type="button" onClick={() => setDialog({ type: "add" })} className="btn-primary">
          Add category
        </button>
      </PageHeader>

      <p role="status" className="mb-4 text-sm font-medium text-emerald-800 empty:hidden">
        {message}
      </p>

      <div className="panel overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-line">
            <tr>
              <th className="th">Category</th>
              <th className="th text-right">Products</th>
              <th className="th hidden text-right sm:table-cell">Units in stock</th>
              <th className="th">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {categories.map((name) => {
              const items = inCategory(name);
              return (
                <tr key={name} className="hover:bg-paper">
                  <td className="td">
                    <Link
                      href={`/products?category=${encodeURIComponent(name)}`}
                      className="text-link"
                    >
                      {name}
                    </Link>
                  </td>
                  <td className="td text-right tabular-nums">{items.length}</td>
                  <td className="td hidden text-right tabular-nums sm:table-cell">
                    {formatNumber(items.reduce((sum, p) => sum + p.stock, 0))}
                  </td>
                  <td className="td">
                    <div className="flex justify-end gap-4">
                      <button
                        type="button"
                        onClick={() => setDialog({ type: "edit", name })}
                        aria-label={`Edit ${name}`}
                        className="py-1 font-medium hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDialog({ type: "delete", name })}
                        aria-label={`Delete ${name}`}
                        className="py-1 font-medium text-crimson-dark hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {categories.length === 0 && (
          <p className="px-4 py-16 text-center text-sm text-muted">
            No categories yet. Add your first category.
          </p>
        )}
      </div>

      {dialog?.type === "add" && (
        <NameDialog
          title="Add category"
          action="Add category"
          taken={categories}
          onSave={(name) => {
            addCategory(name);
            setMessage(`${name} added.`);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === "edit" && (
        <NameDialog
          title="Edit category"
          action="Save changes"
          initialName={dialog.name}
          taken={categories.filter((c) => c !== dialog.name)}
          onSave={(name) => {
            renameCategory(dialog.name, name);
            setMessage(`${name} saved.`);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.type === "delete" && (
        <DeleteDialog
          name={dialog.name}
          productCount={inCategory(dialog.name).length}
          others={categories.filter((c) => c !== dialog.name)}
          onDelete={(moveTo) => {
            const moved = inCategory(dialog.name).length;
            deleteCategory(dialog.name, moveTo);
            setMessage(
              moveTo
                ? `${dialog.name} deleted. ${countLabel(moved)} moved to ${moveTo}.`
                : `${dialog.name} deleted.`,
            );
          }}
          onClose={() => setDialog(null)}
        />
      )}
    </>
  );
}

function NameDialog({
  title,
  action,
  initialName = "",
  taken,
  onSave,
  onClose,
}: {
  title: string;
  action: string;
  initialName?: string;
  taken: string[];
  onSave: (name: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = name.trim();
    if (!value) return setError("Enter a category name.");
    if (taken.some((c) => c.toLowerCase() === value.toLowerCase())) {
      return setError("A category with this name already exists.");
    }
    onSave(value);
    closeModal(e);
  }

  return (
    <Modal title={title} keepOpen onClose={onClose}>
      <form onSubmit={submit} className="mt-5">
        <label className="block text-sm font-medium">
          Category name
          <input
            autoFocus
            required
            maxLength={40}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            aria-invalid={error !== ""}
            aria-describedby="category-error"
            className="field mt-1.5 w-full font-normal"
          />
        </label>
        <p id="category-error" role="alert" className="mt-2 text-sm text-crimson-dark empty:hidden">
          {error}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={closeModal} className="btn">
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            {action}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteDialog({
  name,
  productCount,
  others,
  onDelete,
  onClose,
}: {
  name: string;
  productCount: number;
  others: string[];
  onDelete: (moveTo?: string) => void;
  onClose: () => void;
}) {
  const [moveTo, setMoveTo] = useState("");
  const mustMove = productCount > 0;
  const blocked = mustMove && others.length === 0;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onDelete(mustMove ? moveTo : undefined);
    closeModal(e);
  }

  return (
    <Modal title={`Delete ${name}?`} onClose={onClose}>
      <form onSubmit={submit} className="mt-4 text-sm">
        <p className="text-muted">
          {blocked
            ? `This is the only category and it has ${countLabel(productCount)}. Add another category first, so there is somewhere to move them.`
            : mustMove
              ? `This category has ${countLabel(productCount)}. Choose where to move them. No product is deleted.`
              : "This category has no products."}
        </p>
        {mustMove && !blocked && (
          <label className="mt-4 block font-medium">
            Move products to
            <select
              required
              value={moveTo}
              onChange={(e) => setMoveTo(e.target.value)}
              className="field mt-1.5 w-full font-normal"
            >
              <option value="" disabled>
                Choose a category
              </option>
              {others.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={closeModal} className="btn">
            Cancel
          </button>
          {!blocked && (
            <button type="submit" className="btn-primary">
              Delete category
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
