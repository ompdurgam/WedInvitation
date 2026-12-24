import type { Metadata } from "next";
import Link from "next/link";
import {
  ExportLink,
  Filters,
  KIND_LABEL,
  ORDER_PILL,
  PRODUCT_LABEL,
  PageHead,
  Pager,
  StatTile,
  adminStyles as styles,
  dateTime,
  num,
  pageNo,
  pick,
  rupees,
  str,
  type RawParams,
} from "@/features/admin";
import { listOrdersPage, type OrderFilter } from "@/features/admin/queries";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Admin · Payments" };

const STATUSES = ["", "paid", "created", "failed", "refunded"] as const;
const PRODUCTS = ["", "website", "digital_invite", "combo", "invitation_card"] as const;
const RANGES = ["", "7", "30", "90", "365"] as const;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  await requireAdmin();
  const sp = await searchParams;
  const f: OrderFilter = { q: str(sp, "q"), status: pick(sp, "status", STATUSES, ""), product: pick(sp, "product", PRODUCTS, ""), range: pick(sp, "range", RANGES, ""), page: pageNo(sp) };
  const data = await listOrdersPage(f);
  const t = data.totals;
  const params = { q: f.q, status: f.status, product: f.product, range: f.range };
  const filtered = f.q || f.status || f.product || f.range;
  const scope = filtered ? "in these results" : "all time";

  return (
    <>
      <PageHead title="Payments" sub="Every order: Razorpay checkouts and the cash or UPI payments you recorded.">
        <ExportLink kind="orders" />
      </PageHead>

      <div className={styles.tiles}>
        <StatTile label="Collected" value={rupees(t.paid)} foot={<span>{num(t.paidCount)} paid · {scope}</span>} />
        <StatTile label="Average order" value={rupees(t.paidCount ? t.paid / t.paidCount : 0)} foot={<span>{scope}</span>} />
        <StatTile label="Failed payments" value={num(t.failed)} foot={<span>declined or cancelled · {scope}</span>} />
        <StatTile label="Not finished" value={num(t.open)} foot={<span>checkouts started, never paid</span>} />
      </div>

      <Filters
        action="/admin/orders"
        q={f.q}
        placeholder="Search customer, phone, address or Razorpay ID"
        selects={[
          { name: "status", label: "Status", value: f.status, options: [{ value: "", label: "Any status" }, { value: "paid", label: "Paid" }, { value: "created", label: "Not finished" }, { value: "failed", label: "Failed" }, { value: "refunded", label: "Refunded" }] },
          { name: "product", label: "Product", value: f.product, options: [{ value: "", label: "All products" }, { value: "website", label: "Website" }, { value: "digital_invite", label: "Digital invitation" }, { value: "combo", label: "Website + invitation" }] },
          { name: "range", label: "When", value: f.range, options: [{ value: "", label: "All time" }, { value: "7", label: "Last 7 days" }, { value: "30", label: "Last 30 days" }, { value: "90", label: "Last 90 days" }, { value: "365", label: "Last 12 months" }] },
        ]}
      />
      <div className={styles.resultLine}><span>{num(data.total)} {data.total === 1 ? "order" : "orders"}{filtered ? " match" : ""}</span></div>

      <div className={styles.tableWrap}>
        {data.rows.length === 0 ? (
          <p className={styles.empty}>{filtered ? "No order matches these filters." : "No orders yet."}</p>
        ) : (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Amount</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Status</th>
                <th>How</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((o) => (
                <tr key={o.id}>
                  <td data-head className={styles.num} style={{ textAlign: "left" }}>
                    <b>{rupees(o.amountPaise)}</b>
                    <div className={styles.mono} title={o.id}>#{o.id.slice(0, 8)}</div>
                  </td>
                  <td data-label="Customer">
                    {o.userId ? <Link href={`/admin/customers/${o.userId}`} className={styles.strong}>{o.owner ?? o.username}</Link> : <span className={styles.muted}>Deleted account</span>}
                    {o.slug && <div className={styles.muted}>{o.kind ? KIND_LABEL[o.kind] : ""} · {o.slug}</div>}
                  </td>
                  <td data-label="Product">{PRODUCT_LABEL[o.product]}</td>
                  <td data-label="Status">{ORDER_PILL[o.status]}</td>
                  <td data-label="How">
                    {o.manual ? "Cash / UPI (recorded)" : o.method ? `Razorpay · ${o.method.toUpperCase()}` : o.razorpayOrderId ? "Razorpay" : "—"}
                    {o.attempts > 1 && <div className={styles.muted}>{o.attempts} attempts</div>}
                  </td>
                  <td data-label="When">{dateTime(o.paidAt ?? o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <Pager path="/admin/orders" params={params} page={data.page} pages={data.pages} total={data.total} noun={["order", "orders"]} />
      <p className={styles.note}>All sales are final (see the <Link href="/refund-policy">Refund Policy</Link>). The only money that goes back is a duplicate or failed charge, returned from the Razorpay dashboard; it shows here as Refunded when the webhook reports it.</p>
    </>
  );
}
