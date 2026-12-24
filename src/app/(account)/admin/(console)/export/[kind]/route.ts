import { toCsv } from "@/features/admin/lib/csv";
import { exportCustomers, exportEvents, exportOrders, exportSites } from "@/features/admin/queries";
import { logEvent } from "@/lib/audit";
import { requireAdmin } from "@/lib/auth/dal";

/** Admin CSV downloads: /admin/export/customers, /sites, /orders, /activity. */
export async function GET(_req: Request, { params }: { params: Promise<{ kind: string }> }) {
  const me = await requireAdmin();
  const { kind } = await params;
  let csv: string;
  switch (kind) {
    case "customers": {
      const rows = (await exportCustomers()).map((r) => ({ ...r, revenue: Number(r.revenuePaise) / 100 }));
      csv = toCsv(rows, [
        { key: "name", label: "Name" },
        { key: "username", label: "User ID" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email" },
        { key: "isActive", label: "Active" },
        { key: "sites", label: "Pages" },
        { key: "revenue", label: "Paid (INR)" },
        { key: "createdAt", label: "Joined" },
        { key: "lastLoginAt", label: "Last sign-in" },
        { key: "id", label: "Account ID" },
      ]);
      break;
    }
    case "sites":
      csv = toCsv(await exportSites(), [
        { key: "kind", label: "Type" },
        { key: "slug", label: "Address" },
        { key: "status", label: "Status" },
        { key: "paid", label: "Paid" },
        { key: "owner", label: "Customer" },
        { key: "weddingDate", label: "Wedding date" },
        { key: "createdAt", label: "Created" },
        { key: "publishedAt", label: "Published" },
        { key: "expiresAt", label: "Online until" },
        { key: "id", label: "Page ID" },
      ]);
      break;
    case "orders": {
      const rows = (await exportOrders()).map((r) => ({ ...r, amount: r.amountPaise / 100 }));
      csv = toCsv(rows, [
        { key: "createdAt", label: "Created" },
        { key: "paidAt", label: "Paid at" },
        { key: "status", label: "Status" },
        { key: "product", label: "Product" },
        { key: "amount", label: "Amount" },
        { key: "currency", label: "Currency" },
        { key: "manual", label: "Cash/UPI recorded by admin" },
        { key: "razorpayOrderId", label: "Razorpay order" },
        { key: "customer", label: "Customer" },
        { key: "site", label: "Page" },
        { key: "note", label: "Note" },
        { key: "id", label: "Order ID" },
      ]);
      break;
    }
    case "activity":
      csv = toCsv(await exportEvents(), [
        { key: "createdAt", label: "When" },
        { key: "actorLabel", label: "By" },
        { key: "actorRole", label: "Role" },
        { key: "action", label: "Action" },
        { key: "summary", label: "What happened" },
        { key: "targetType", label: "On" },
        { key: "targetId", label: "Target ID" },
        { key: "ip", label: "IP address" },
      ]);
      break;
    default:
      return new Response("Not found", { status: 404 });
  }

  await logEvent({ actor: me, action: "settings.export", summary: `Downloaded the ${kind} list` });
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="wedinvitation-${kind}-${stamp}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
