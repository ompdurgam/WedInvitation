import type { Metadata } from "next";
import { AccountHeader, CreateCustomerForm, CustomerList, accountStyles as styles } from "@/features/accounts";
import { listCustomers } from "@/features/accounts/queries";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata: Metadata = { title: "Admin · Customers" };

export default async function AdminPage() {
  const admin = await requireAdmin();
  const customers = (await listCustomers()).map((c) => ({
    ...c,
    lastLoginAt: c.lastLoginAt?.toISOString() ?? null,
    sites: Number(c.sites),
  }));

  return (
    <div className={styles.page}>
      <AccountHeader user={admin} />
      <main className={styles.wrap}>
        <div className={styles.head}>
          <h1>Customers</h1>
          <p>{customers.length} {customers.length === 1 ? "account" : "accounts"}. Create a login, then send it on WhatsApp.</p>
        </div>
        <div className={styles.grid}>
          <section className={styles.card} aria-labelledby="new-customer">
            <h2 id="new-customer">New customer</h2>
            <p>They sign in at /login and are asked to change the password.</p>
            <CreateCustomerForm />
          </section>
          <section className={styles.card} aria-labelledby="all-customers">
            <h2 id="all-customers">All customers</h2>
            <CustomerList customers={customers} />
          </section>
        </div>
      </main>
    </div>
  );
}
