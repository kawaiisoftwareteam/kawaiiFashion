"use client";

import { useState } from "react";
import {
  delivery,
  formatBDT,
  formatDay,
  formatNumber,
  getCustomer,
  ORDER_STATUSES,
  subtotal,
  type Order,
  type OrderStatus,
} from "@/data/demo";
import { useAdminStore } from "./AdminStore";
import Modal from "./Modal";
import ProductImage from "./ProductImage";
import StatusBadge from "./StatusBadge";

/** Orders list; an order number opens its details. */
export default function OrderTable({
  orders,
  compact = false,
}: {
  orders: Order[];
  compact?: boolean;
}) {
  const store = useAdminStore();
  const [openId, setOpenId] = useState<string | null>(null);
  // Read from the store so the dialog survives the row leaving a filter.
  const open = store.orders.find((o) => o.id === openId);
  const extra = compact ? "hidden" : "hidden md:table-cell";

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-line">
            <tr>
              <th className="th">Order</th>
              <th className="th">Customer</th>
              <th className={`th ${extra}`}>Area</th>
              <th className={`th ${extra}`}>Payment</th>
              <th className="th hidden sm:table-cell">Status</th>
              <th className="th text-right">Total (BDT)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.map((order) => {
              const customer = getCustomer(order.customerId);
              return (
                <tr key={order.id} className="hover:bg-paper">
                  <td className="td whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setOpenId(order.id)}
                      className="text-link font-semibold"
                    >
                      {order.id}
                    </button>
                    <div className="text-xs text-muted">{formatDay(order.daysAgo)}</div>
                  </td>
                  <td className="td">
                    {customer.name}
                    <div className="mt-1 sm:hidden">
                      <StatusBadge status={order.status} />
                    </div>
                  </td>
                  <td className={`td text-muted ${extra}`}>{customer.area}</td>
                  <td className={`td text-muted ${extra}`}>{order.payment}</td>
                  <td className="td hidden sm:table-cell">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="td text-right font-medium tabular-nums">
                    {formatNumber(subtotal(order) + delivery(order))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {open && <OrderDialog order={open} onClose={() => setOpenId(null)} />}
    </>
  );
}

function OrderDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const { allProducts, setOrderStatus } = useAdminStore();
  const customer = getCustomer(order.customerId);

  return (
    <Modal
      title={`Order ${order.id}`}
      subtitle={`${formatDay(order.daysAgo, true)}, ${order.payment}`}
      onClose={onClose}
    >
      <div className="mt-5 text-sm">
        <p className="font-medium">{customer.name}</p>
        <p className="text-muted">{customer.email}</p>
        <p className="text-muted">{customer.area}</p>
      </div>

      <ul className="mt-5 divide-y divide-line border-y border-line">
        {order.lines.map((line) => {
          const product = allProducts.find((p) => p.id === line.productId)!;
          return (
            <li key={line.productId} className="flex items-center gap-3 py-3 text-sm">
              <ProductImage src={product.image} />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{product.name}</p>
                <p className="text-muted">
                  {line.qty} × {formatBDT(line.price)}
                </p>
              </div>
              <p className="tabular-nums">{formatNumber(line.qty * line.price)}</p>
            </li>
          );
        })}
      </ul>

      <dl className="mt-4 grid grid-cols-2 gap-y-1 text-sm">
        <dt className="text-muted">Delivery</dt>
        <dd className="text-right">{delivery(order) ? formatBDT(delivery(order)) : "Free"}</dd>
        <dt className="font-semibold">Total</dt>
        <dd className="text-right font-semibold">{formatBDT(subtotal(order) + delivery(order))}</dd>
      </dl>

      <label className="mt-6 flex items-center justify-between gap-4 text-sm font-medium">
        Order status
        <select
          value={order.status}
          onChange={(e) => setOrderStatus(order.id, e.target.value as OrderStatus)}
          className="field"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
    </Modal>
  );
}
