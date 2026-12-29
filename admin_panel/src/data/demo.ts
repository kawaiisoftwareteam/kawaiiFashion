/**
 * Demo orders and customers. Products come from the storefront catalogue
 * (catalog.json); everything else is invented by a seeded generator, so the
 * server and the browser always produce the same numbers.
 */
import catalog from "./catalog.json";

export const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type Product = {
  id: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  image: string;
  listing: string;
  stock: number;
  visible: boolean;
};

export type Customer = { id: string; name: string; email: string; area: string };

export type Order = {
  id: string;
  customerId: string;
  /** Whole days before "today"; 0 is today. */
  daysAgo: number;
  lines: { productId: string; qty: number; price: number }[];
  payment: string;
  status: OrderStatus;
};

const LOW_STOCK = 10;
const HISTORY_DAYS = 180;
const TODAY = Date.UTC(2026, 11, 29);
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

let seed = 20261229;
function random() {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const int = (max: number) => Math.floor(random() * max);
const pick = <T,>(list: readonly T[]) => list[int(list.length)];

export const initialProducts: Product[] = catalog.map((product, index) => ({
  ...product,
  // Pre-order and upcoming items have no stock yet.
  stock:
    product.listing !== "Active" ? 0 : index % 9 === 4 ? int(LOW_STOCK) : 18 + int(120),
  visible: true,
}));

const FIRST =
  "Nusrat Tanvir Farhana Rakib Sadia Imran Tasnim Arif Mehjabin Sabbir Ayesha Fahim Rumana Shakil Jannat Nafis Lamia Hasan Priya Zubair".split(
    " ",
  );
const LAST =
  "Rahman Islam Chowdhury Akter Hossain Karim Ahmed Sultana Das Khan Sarker Haque Barua Mahmud Siddiqua Roy Talukder".split(
    " ",
  );
const AREAS = [
  "Dhanmondi, Dhaka",
  "Gulshan, Dhaka",
  "Uttara, Dhaka",
  "Mirpur, Dhaka",
  "Banani, Dhaka",
  "Agrabad, Chattogram",
  "Zindabazar, Sylhet",
  "Boalia, Rajshahi",
  "Sonadanga, Khulna",
];
const PAYMENTS = ["bKash", "bKash", "Cash on delivery", "Cash on delivery", "Nagad", "Card"];

export const customers: Customer[] = [];
export const initialOrders: Order[] = [];

function statusFor(daysAgo: number): OrderStatus {
  if (random() < 0.06) return "Cancelled";
  const roll = random();
  if (daysAgo > 6) return "Delivered";
  if (daysAgo > 3) return roll < 0.35 ? "Shipped" : "Delivered";
  if (daysAgo > 0) return roll < 0.2 ? "Pending" : roll < 0.6 ? "Processing" : "Shipped";
  return roll < 0.7 ? "Pending" : "Processing";
}

function newCustomer(): Customer {
  const n = customers.length;
  // 20 and 17 share no factor, so names repeat only after 340 customers.
  const first = FIRST[n % FIRST.length];
  const last = LAST[n % LAST.length];
  const customer = {
    id: `C-${1001 + n}`,
    name: `${first} ${last}`,
    email: `${first}.${last}${n + 1}@example.com`.toLowerCase(),
    area: pick(AREAS),
  };
  customers.push(customer);
  return customer;
}

const sellable = initialProducts.filter((p) => p.listing !== "Upcoming");
for (let daysAgo = HISTORY_DAYS - 1; daysAgo >= 0; daysAgo--) {
  const weekday = new Date(TODAY - daysAgo * 86400000).getUTCDay();
  const weekend = weekday === 5 || weekday === 6 ? 3 : 0;
  const count = 3 + Math.floor((HISTORY_DAYS - daysAgo) / 55) + weekend + int(4);
  for (let i = 0; i < count; i++) {
    const returning = customers.length > 20 && random() > 0.24;
    const customer = returning ? pick(customers) : newCustomer();
    const lines = new Map<string, Order["lines"][number]>();
    for (let l = 1 + int(3); l > 0; l--) {
      const product = pick(sellable);
      lines.set(product.id, {
        productId: product.id,
        qty: random() < 0.75 ? 1 : 2,
        price: product.price,
      });
    }
    initialOrders.push({
      id: `KM-${10001 + initialOrders.length}`,
      customerId: customer.id,
      daysAgo,
      lines: [...lines.values()],
      payment: pick(PAYMENTS),
      status: statusFor(daysAgo),
    });
  }
}
initialOrders.reverse();

const customerById = new Map(customers.map((c) => [c.id, c]));
export const getCustomer = (id: string) => customerById.get(id)!;

export const isLowStock = (p: Product) => p.listing === "Active" && p.stock < LOW_STOCK;

/** Product total, without delivery. This is what "sales" means everywhere. */
export const subtotal = (order: Order) =>
  order.lines.reduce((sum, line) => sum + line.price * line.qty, 0);

/** Same rule as the storefront: free from BDT 5,000, otherwise BDT 120. */
export const delivery = (order: Order) => (subtotal(order) >= 5000 ? 0 : 120);

export const formatNumber = (n: number) => Math.round(n).toLocaleString("en-US");
export const formatBDT = (n: number) => `BDT ${formatNumber(n)}`;

export function formatDay(daysAgo: number, withYear = false) {
  const d = new Date(TODAY - daysAgo * 86400000);
  const text = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return withYear ? `${text} ${d.getUTCFullYear()}` : text;
}
