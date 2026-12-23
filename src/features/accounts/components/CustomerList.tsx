"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./accounts.module.css";
import { CustomerActions } from "./CustomerActions";

export type CustomerRow = {
  id: string;
  name: string | null;
  username: string;
  phone: string | null;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  sites: number;
};

const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Never";

/** Searchable customer list. Cards on phones (no sideways table scrolling). */
export function CustomerList({ customers }: { customers: CustomerRow[] }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const shown = needle
    ? customers.filter((c) => [c.name, c.username, c.phone].some((v) => v?.toLowerCase().includes(needle)))
    : customers;

  return (
    <div>
      <input
        className={`input ${styles.search}`}
        type="search"
        placeholder="Search name, User ID or phone"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Search customers"
      />
      {shown.length === 0 ? (
        <p className={styles.empty}>{customers.length === 0 ? "No customers yet. Create the first one." : "No customer matches that search."}</p>
      ) : (
        <ul className={styles.list}>
          {shown.map((c) => (
            <li key={c.id} className={styles.row}>
              <div className={styles.rowTop}>
                <Link href={`/admin/customers/${c.id}`} className={styles.nameLink}><b>{c.name ?? c.username}</b></Link>
                <span className={`${styles.status} ${c.isActive ? styles.on : styles.off}`}>{c.isActive ? "Active" : "Off"}</span>
              </div>
              <div className={styles.meta}>
                <span>User ID <span className={styles.mono}>{c.username}</span></span>
                {c.phone && <span>{c.phone}</span>}
                <span>{c.sites} {c.sites === 1 ? "site" : "sites"}</span>
                <span>Last sign-in: {when(c.lastLoginAt)}</span>
                {c.mustChangePassword && <span>Hasn&apos;t changed password yet</span>}
              </div>
              <div className={styles.rowActions}>
                <Link className="btn btn-primary btn-sm" href={`/admin/customers/${c.id}`}>Edit details &amp; pages</Link>
              </div>
              <CustomerActions id={c.id} isActive={c.isActive} name={c.name ?? c.username} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
