"use client";

import { useActionState, useState } from "react";
import { savePricing } from "../actions";
import { MAX_DISCOUNT, MAX_MRP, PRODUCT_LABELS, PRODUCTS, priceLabel, salePrice, type Pricing, type ProductKey } from "../lib/model";
import styles from "./PricingForm.module.css";

/** Admin: actual price and discount per product, with what the customer pays shown as they type. */
export function PricingForm({ initial }: { initial: Pricing }) {
  const [state, action, pending] = useActionState(savePricing, undefined);
  const [values, setValues] = useState(() =>
    Object.fromEntries(PRODUCTS.map((k) => [k, { mrp: String(initial[k].mrp), discount: String(initial[k].discount) }])) as Record<ProductKey, { mrp: string; discount: string }>,
  );
  const set = (k: ProductKey, field: "mrp" | "discount", v: string) => setValues((s) => ({ ...s, [k]: { ...s[k], [field]: v.replace(/[^\d]/g, "").slice(0, 6) } }));
  const sale = (k: ProductKey) => salePrice({ mrp: Number(values[k].mrp) || 0, discount: Math.min(Number(values[k].discount) || 0, 100) });
  const sum = sale("website") + sale("invitation");

  return (
    <form action={action} className={styles.form} noValidate>
      {PRODUCTS.map((k) => (
        <fieldset key={k} className={styles.item}>
          <legend>{PRODUCT_LABELS[k]}</legend>
          <div className={styles.fields}>
            <label>
              <span className="field-label">Actual price (₹)</span>
              <input className="input" name={`${k}.mrp`} inputMode="numeric" value={values[k].mrp} onChange={(e) => set(k, "mrp", e.target.value)} aria-describedby={`${k}-pays`} max={MAX_MRP} required />
            </label>
            <label>
              <span className="field-label">Discount (%)</span>
              <input className="input" name={`${k}.discount`} inputMode="numeric" value={values[k].discount} onChange={(e) => set(k, "discount", e.target.value)} aria-describedby={`${k}-pays`} max={MAX_DISCOUNT} required />
            </label>
          </div>
          <p className={styles.pays} id={`${k}-pays`}>
            Customer pays <b>{priceLabel(sale(k))}</b>
            {Number(values[k].discount) > 0 && Number(values[k].mrp) > 0 && <s>₹{Number(values[k].mrp).toLocaleString("en-IN")}</s>}
            {k === "combo" && sale("combo") >= sum && sum > 0 && <span className={styles.warn}> · costs the same or more than buying both (₹{sum.toLocaleString("en-IN")})</span>}
          </p>
        </fieldset>
      ))}
      {state?.error && <p className={styles.error} role="alert">{state.error}</p>}
      {state?.ok && <p className={styles.success} role="status">Prices saved. Every page now shows the new prices.</p>}
      <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Save prices"}</button>
      <p className={styles.note}>New prices apply to new payments straight away. Pages already paid for are not affected.</p>
    </form>
  );
}
