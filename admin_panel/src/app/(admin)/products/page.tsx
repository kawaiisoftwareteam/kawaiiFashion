import type { Metadata } from "next";
import ProductsView from "./ProductsView";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const { stock, category } = await searchParams;
  return (
    <ProductsView
      initialLowOnly={stock === "low"}
      initialCategory={typeof category === "string" ? category : ""}
    />
  );
}
