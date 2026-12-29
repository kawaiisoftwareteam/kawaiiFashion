"use client";

import { useMemo, useState } from "react";
import { useAdminStore } from "@/components/AdminStore";
import PageHeader from "@/components/PageHeader";
import Pagination from "@/components/Pagination";
import { customers, formatDay, formatNumber, subtotal } from "@/data/demo";

const PAGE_SIZE = 12;
const SORTS = { spent: "Highest spend", orders: "Most orders", recent: "Latest order" };
type Sort = keyof typeof SORTS;

export default function CustomersView() {
  const { orders } = useAdminStore();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("spent");
  const [page, setPage] = useState(0);

  const all = useMemo(() => {
    const stats = new Map(
      customers.map((c) => [c.id, { ...c, orders: 0, spent: 0, recent: Infinity }]),
    );
    for (const o of orders) {
      const c = stats.get(o.customerId)!;
      c.recent = Math.min(c.recent, o.daysAgo);
      if (o.status === "Cancelled") continue;
      c.orders++;
      c.spent += subtotal(o);
    }
    return [...stats.values()];
  }, [orders]);

  const q = query.trim().toLowerCase();
  const rows = all
    .filter((c) => !q || `${c.name} ${c.email} ${c.area}`.toLowerCase().includes(q))
    .sort((a, b) => (sort === "recent" ? a.recent - b.recent : b[sort] - a[sort]));

  return (
    <>
      <PageHeader title="Customers" />
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
          placeholder="Name, email or area"
          aria-label="Search customers"
          className="field w-full sm:w-72"
        />
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as Sort);
            setPage(0);
          }}
          aria-label="Sort by"
          className="field"
        >
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="panel">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-line">
              <tr>
                <th className="th">Customer</th>
                <th className="th hidden md:table-cell">Area</th>
                <th className="th hidden sm:table-cell">Latest order</th>
                <th className="th text-right">Orders</th>
                <th className="th text-right">Spent (BDT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((c) => (
                <tr key={c.id} className="hover:bg-paper">
                  <td className="td">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs break-all text-muted">{c.email}</p>
                  </td>
                  <td className="td hidden text-muted md:table-cell">{c.area}</td>
                  <td className="td hidden text-muted sm:table-cell">{formatDay(c.recent)}</td>
                  <td className="td text-right tabular-nums">{c.orders}</td>
                  <td className="td text-right font-medium tabular-nums">
                    {formatNumber(c.spent)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <p className="px-4 py-16 text-center text-sm text-muted">
            No customers match this search.
          </p>
        )}
        <Pagination page={page} pageSize={PAGE_SIZE} total={rows.length} onChange={setPage} />
      </div>
    </>
  );
}
