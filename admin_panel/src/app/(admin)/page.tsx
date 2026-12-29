"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAdminStore } from "@/components/AdminStore";
import OrderTable from "@/components/OrderTable";
import PageHeader from "@/components/PageHeader";
import ProductImage from "@/components/ProductImage";
import SalesChart, { type DayPoint } from "@/components/SalesChart";
import { formatBDT, formatDay, formatNumber, isLowStock, subtotal, type Order } from "@/data/demo";

const RANGES = [7, 30, 90];

/** Orders that count as sales, from `from` up to but not including `to` days ago. */
const salesBetween = (orders: Order[], from: number, to: number) =>
  orders.filter((o) => o.daysAgo >= from && o.daysAgo < to && o.status !== "Cancelled");

const totalSales = (orders: Order[]) => orders.reduce((sum, o) => sum + subtotal(o), 0);

function Delta({ now, before, days }: { now: number; before: number; days: number }) {
  if (!before) return null;
  const change = Math.round((now / before - 1) * 100);
  const color = change > 0 ? "text-emerald-800" : change < 0 ? "text-crimson-dark" : "text-muted";
  return (
    <p className="text-sm text-muted">
      <span className={`font-semibold ${color}`}>
        {change > 0 ? "+" : change < 0 ? "−" : ""}
        {Math.abs(change)}%
      </span>{" "}
      vs previous {days} days
    </p>
  );
}

export default function OverviewPage() {
  const { orders, products, allProducts } = useAdminStore();
  const [days, setDays] = useState(30);
  const [asTable, setAsTable] = useState(false);

  const stats = useMemo(() => {
    const current = salesBetween(orders, 0, days);
    const sales = totalSales(current);

    const firstOrder = new Map<string, number>();
    for (const o of orders) {
      firstOrder.set(o.customerId, Math.max(o.daysAgo, firstOrder.get(o.customerId) ?? 0));
    }

    const points: DayPoint[] = Array.from({ length: days }, (_, i) => ({
      daysAgo: days - 1 - i,
      sales: 0,
      orders: 0,
      previous: 0,
    }));
    const previous = salesBetween(orders, days, days * 2);
    for (const order of previous) {
      points[days * 2 - 1 - order.daysAgo].previous += subtotal(order);
    }
    const categoryOf = new Map(allProducts.map((p) => [p.id, p.category]));
    const byCategory = new Map<string, { sales: number; units: number }>();
    for (const order of current) {
      const point = points[days - 1 - order.daysAgo];
      point.sales += subtotal(order);
      point.orders++;
      for (const line of order.lines) {
        const key = categoryOf.get(line.productId)!;
        const total = byCategory.get(key) ?? { sales: 0, units: 0 };
        total.sales += line.price * line.qty;
        total.units += line.qty;
        byCategory.set(key, total);
      }
    }

    return {
      sales,
      previousSales: totalSales(previous),
      orders: current.length,
      average: current.length ? sales / current.length : 0,
      newCustomers: [...firstOrder.values()].filter((day) => day < days).length,
      points,
      categories: [...byCategory].sort((a, b) => b[1].sales - a[1].sales),
    };
  }, [orders, allProducts, days]);

  const pending = orders.filter((o) => o.status === "Pending").length;
  const lowStock = products.filter(isLowStock).sort((a, b) => a.stock - b.stock);
  const topCategory = stats.categories[0]?.[1].sales ?? 1;

  return (
    <>
      <PageHeader title="Overview">
        <div
          role="group"
          aria-label="Date range"
          className="flex rounded-lg border border-line bg-white p-1"
        >
          {RANGES.map((range) => (
            <button
              key={range}
              type="button"
              aria-pressed={days === range}
              onClick={() => setDays(range)}
              className="h-8 rounded-md px-3 text-sm font-medium text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-white"
            >
              {range} days
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="panel p-5 sm:p-6" aria-labelledby="sales-title">
          <div className="flex items-start justify-between gap-4">
            <h2 id="sales-title" className="text-sm font-medium text-muted">
              Sales, excluding delivery and cancelled orders
            </h2>
            <button
              type="button"
              onClick={() => setAsTable((t) => !t)}
              className="text-link shrink-0"
            >
              {asTable ? "Show chart" : "Show table"}
            </button>
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
              {formatBDT(stats.sales)}
            </p>
            <Delta now={stats.sales} before={stats.previousSales} days={days} />
          </div>

          <div className="mt-6">
            {asTable ? (
              <div
                className="h-60 overflow-y-auto"
                tabIndex={0}
                role="region"
                aria-label="Daily sales table"
              >
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-white">
                    <tr>
                      <th className="th max-sm:px-2">Day</th>
                      <th className="th max-sm:px-2 text-right">Orders</th>
                      <th className="th max-sm:px-2 text-right">Sales (BDT)</th>
                      <th className="th max-sm:px-2 text-right">Previous (BDT)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {[...stats.points].reverse().map((p) => (
                      <tr key={p.daysAgo}>
                        <td className="px-2 py-2 whitespace-nowrap sm:px-4">
                          {formatDay(p.daysAgo)}
                        </td>
                        <td className="px-2 py-2 whitespace-nowrap sm:px-4 text-right tabular-nums">
                          {p.orders}
                        </td>
                        <td className="px-2 py-2 whitespace-nowrap sm:px-4 text-right tabular-nums">
                          {formatNumber(p.sales)}
                        </td>
                        <td className="px-2 py-2 whitespace-nowrap sm:px-4 text-right text-muted tabular-nums">
                          {formatNumber(p.previous)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <SalesChart days={stats.points} />
            )}
          </div>

          <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5">
            {[
              ["Orders", formatNumber(stats.orders)],
              ["Average order", formatBDT(stats.average)],
              ["New customers", formatNumber(stats.newCustomers)],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col justify-between gap-1">
                <dt className="text-xs text-muted sm:text-sm">{label}</dt>
                <dd className="font-semibold whitespace-nowrap sm:text-xl">{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="panel p-5" aria-labelledby="todo-title">
          <h2 id="todo-title" className="font-semibold">
            To do now
          </h2>
          <Link
            href="/orders?status=Pending"
            className="mt-4 flex items-center justify-between rounded-lg bg-blush/60 px-4 py-3 hover:bg-blush"
          >
            <span className="text-sm font-medium">Orders to confirm</span>
            <span className="text-2xl font-semibold">{pending}</span>
          </Link>
          <div className="mt-6 flex items-baseline justify-between">
            <h3 className="text-sm font-semibold">Low stock</h3>
            <Link href="/products?stock=low" className="text-link">
              Restock
            </Link>
          </div>
          {lowStock.length ? (
            <ul className="mt-2 divide-y divide-line">
              {lowStock.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3 text-sm">
                  <ProductImage src={p.image} size={40} />
                  <span className="min-w-0 flex-1 leading-snug">{p.name}</span>
                  <span className="font-semibold whitespace-nowrap">{p.stock} left</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">Every active product has enough stock.</p>
          )}
        </section>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section className="panel p-5" aria-labelledby="category-title">
          <h2 id="category-title" className="font-semibold">
            Sales by category
          </h2>
          <p className="text-sm text-muted">BDT, last {days} days</p>
          <ul className="mt-4 space-y-1">
            {stats.categories.map(([name, { sales, units }]) => (
              <li key={name} tabIndex={0} className="group relative rounded-md py-1.5 text-sm">
                <div className="flex justify-between gap-3">
                  <span>{name}</span>
                  <span className="font-medium tabular-nums">{formatNumber(sales)}</span>
                </div>
                <div
                  className="mt-1.5 h-2.5 rounded-r bg-crimson group-hover:bg-crimson-dark"
                  style={{ width: `${(sales / topCategory) * 100}%` }}
                />
                <span className="pointer-events-none absolute right-0 bottom-full z-10 hidden rounded-lg border border-line bg-white px-3 py-2 text-xs shadow-md group-hover:block group-focus:block">
                  <strong className="font-semibold">
                    {Math.round((sales / stats.sales) * 100)}%
                  </strong>{" "}
                  of sales, {units} units
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel self-start" aria-labelledby="recent-title">
          <div className="flex items-baseline justify-between px-4 pt-5 pb-2">
            <h2 id="recent-title" className="font-semibold">
              Latest orders
            </h2>
            <Link href="/orders" className="text-link">
              All orders
            </Link>
          </div>
          <OrderTable orders={orders.slice(0, 7)} compact />
        </section>
      </div>
    </>
  );
}
