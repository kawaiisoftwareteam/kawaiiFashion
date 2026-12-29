"use client";

import { createContext, useContext, useMemo, useState } from "react";
import {
  initialOrders,
  initialProducts,
  type Order,
  type OrderStatus,
  type Product,
} from "@/data/demo";

type Store = {
  orders: Order[];
  products: Product[];
  /** Includes deleted products, which past orders and sales still refer to. */
  allProducts: Product[];
  /** Alphabetical. A category can be empty. */
  categories: string[];
  setOrderStatus: (id: string, status: OrderStatus) => void;
  addProduct: (product: Omit<Product, "id">) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  /** Does nothing when the category already exists. */
  addCategory: (name: string) => void;
  renameCategory: (from: string, to: string) => void;
  /** `moveTo` is required while the category still has products. */
  deleteCategory: (name: string, moveTo?: string) => void;
};

const sorted = (names: string[]) => [...new Set(names)].sort((a, b) => a.localeCompare(b, "en"));

const StoreContext = createContext<Store | null>(null);

/** Holds demo edits in memory; a page reload restores the original data. */
export function AdminStoreProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState(initialOrders);
  const [allProducts, setAllProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(() =>
    sorted(initialProducts.map((p) => p.category)),
  );
  const [deletedIds, setDeletedIds] = useState<ReadonlySet<string>>(new Set());

  const store = useMemo<Store>(() => {
    const moveProducts = (from: string, to: string) =>
      setAllProducts((all) => all.map((p) => (p.category === from ? { ...p, category: to } : p)));

    return {
      orders,
      products: allProducts.filter((p) => !deletedIds.has(p.id)),
      allProducts,
      categories,
      setOrderStatus: (id, status) =>
        setOrders((all) => all.map((o) => (o.id === id ? { ...o, status } : o))),
      addProduct: (product) =>
        setAllProducts((all) => [{ ...product, id: `new-${all.length + 1}` }, ...all]),
      updateProduct: (id, patch) =>
        setAllProducts((all) => all.map((p) => (p.id === id ? { ...p, ...patch } : p))),
      deleteProduct: (id) => setDeletedIds((ids) => new Set(ids).add(id)),
      addCategory: (name) => setCategories((all) => sorted([...all, name])),
      renameCategory: (from, to) => {
        setCategories((all) => sorted(all.map((c) => (c === from ? to : c))));
        moveProducts(from, to);
      },
      deleteCategory: (name, moveTo) => {
        setCategories((all) => all.filter((c) => c !== name));
        if (moveTo) moveProducts(name, moveTo);
      },
    };
  }, [orders, allProducts, categories, deletedIds]);

  return <StoreContext value={store}>{children}</StoreContext>;
}

export function useAdminStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useAdminStore needs AdminStoreProvider");
  return store;
}
