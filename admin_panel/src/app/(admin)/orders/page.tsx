import type { Metadata } from "next";
import { ORDER_STATUSES } from "@/data/demo";
import OrdersView from "./OrdersView";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage({ searchParams }: PageProps<"/orders">) {
  const { status } = await searchParams;
  return <OrdersView initialStatus={ORDER_STATUSES.find((s) => s === status) ?? "All"} />;
}
