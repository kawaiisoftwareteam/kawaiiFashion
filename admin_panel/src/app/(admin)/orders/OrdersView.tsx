"use client";

import { useState } from "react";
import { useAdminStore } from "@/components/AdminStore";
import OrderTable from "@/components/OrderTable";
import PageHeader from "@/components/PageHeader";
import Pagination from "@/components/Pagination";
import { getCustomer, ORDER_STATUSES, type OrderStatus } from "@/data/demo";

const PAGE_SIZE = 12;

export default function OrdersView({ initialStatus }: { initialStatus: OrderStatus | "All" }) {
  const { orders } = useAdminStore();
  const [status, setStatus] = useState<OrderStatus | "All">(initialStatus);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);

  const q = query.trim().toLowerCase();
  const matches = orders.filter(
    (o) =>
      !q ||
      o.id.toLowerCase().includes(q) ||
      getCustomer(o.customerId).name.toLowerCase().includes(q),
  );
  const rows = status === "All" ? matches : matches.filter((o) => o.status === status);
  // Changing a status can shorten the list below the current page.
  const current = Math.min(page, Math.max(0, Math.ceil(rows.length / PAGE_SIZE) - 1));

  return (
    <>
      <PageHeader title="Orders">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
          placeholder="Order number or customer"
          aria-label="Search orders"
          className="field w-full sm:w-72"
        />
      </PageHeader>

      <div className="panel">
        <div
          role="group"
          aria-label="Filter by status"
          className="flex gap-1 overflow-x-auto border-b border-line p-2"
        >
          {(["All", ...ORDER_STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={status === s}
              onClick={() => {
                setStatus(s);
                setPage(0);
              }}
              className="h-9 shrink-0 rounded-md px-3 text-sm font-medium text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              {s}{" "}
              <span className="font-normal tabular-nums">
                {s === "All" ? matches.length : matches.filter((o) => o.status === s).length}
              </span>
            </button>
          ))}
        </div>
        {rows.length > 0 ? (
          <OrderTable orders={rows.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE)} />
        ) : (
          <p className="px-4 py-16 text-center text-sm text-muted">
            No orders match. Try another status or search.
          </p>
        )}
        <Pagination
          page={current}
          pageSize={PAGE_SIZE}
          total={rows.length}
          onChange={setPage}
        />
      </div>
    </>
  );
}
