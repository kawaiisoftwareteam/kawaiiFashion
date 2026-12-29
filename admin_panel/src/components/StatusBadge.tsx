import type { OrderStatus } from "@/data/demo";

const STYLES: Record<OrderStatus, string> = {
  Pending: "bg-amber-50 text-amber-900 before:bg-amber-500",
  Processing: "bg-sky-50 text-sky-900 before:bg-sky-600",
  Shipped: "bg-violet-50 text-violet-900 before:bg-violet-600",
  Delivered: "bg-emerald-50 text-emerald-900 before:bg-emerald-600",
  Cancelled: "bg-stone-100 text-stone-700 before:bg-stone-500",
};

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium before:size-1.5 before:rounded-full ${STYLES[status]}`}
    >
      {status}
    </span>
  );
}
