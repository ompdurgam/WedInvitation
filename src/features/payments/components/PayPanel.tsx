"use client";

import { useState } from "react";
import { inr } from "@/features/pricing/lib/model";
import { confirmPayment, startPayment, type ConfirmInput } from "../actions";
import type { Plan, PlanOption } from "../lib/plans";
import styles from "./PayPanel.module.css";

type RazorpayInstance = { open: () => void; on: (event: "payment.failed", cb: (r: { error?: { description?: string } }) => void) => void };
declare global {
  interface Window { Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance }
}

const CHECKOUT_JS = "https://checkout.razorpay.com/v1/checkout.js";

function loadCheckout(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CHECKOUT_JS}"]`);
    const s = existing ?? Object.assign(document.createElement("script"), { src: CHECKOUT_JS, async: true });
    s.addEventListener("load", () => resolve(!!window.Razorpay), { once: true });
    s.addEventListener("error", () => resolve(false), { once: true });
    if (!existing) document.body.appendChild(s);
  });
}

type Props = {
  siteId: string;
  plans: PlanOption[];
  onPaid: () => void;
  /**
   * Razorpay's window is a normal page element, so a modal <dialog> around this panel would sit
   * above it and block it. The parent hides its dialog on open and shows it again on close.
   */
  onCheckoutOpen?: () => void;
  onCheckoutClose?: () => void;
  /** plan picked before the window opened (e.g. "combo" from the pricing card) */
  initialPlan?: Plan;
};

/** Plan choice + Razorpay Checkout. Calls onPaid once the server has verified the payment. */
export function PayPanel({ siteId, plans, onPaid, onCheckoutOpen, onCheckoutClose, initialPlan }: Props) {
  const [plan, setPlan] = useState<Plan>(plans.find((p) => p.plan === initialPlan)?.plan ?? plans[0]?.plan ?? "single");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chosen = plans.find((p) => p.plan === plan) ?? plans[0];

  const pay = async () => {
    setBusy(true);
    setError(null);
    const [ready, res] = await Promise.all([loadCheckout(), startPayment(siteId, plan)]);
    if (!res.ok) {
      setBusy(false);
      if (res.alreadyPaid) onPaid();
      else setError(res.error);
      return;
    }
    if (!ready || !window.Razorpay) {
      setBusy(false);
      setError("The payment window didn't load. Check your internet connection and try again.");
      return;
    }
    const c = res.checkout;
    const rz = new window.Razorpay({
      key: c.key,
      order_id: c.orderId,
      amount: c.amount,
      currency: c.currency,
      name: c.name,
      description: c.description,
      image: `${window.location.origin}/brand/mark.png`,
      prefill: c.prefill,
      theme: { color: "#7a1f3d" },
      handler: async (r: ConfirmInput) => {
        onCheckoutClose?.();
        const ok = await confirmPayment(r);
        setBusy(false);
        if (ok.ok) onPaid();
        else setError(ok.error);
      },
      modal: { ondismiss: () => { setBusy(false); onCheckoutClose?.(); } },
    });
    rz.on("payment.failed", (r) => setError(r.error?.description ? `Payment failed: ${r.error.description}` : "Payment failed. You weren't charged; please try again."));
    onCheckoutOpen?.();
    rz.open();
  };

  return (
    <div className={styles.pay}>
      <p className={styles.lead}>One payment · online for 12 months</p>
      <div className={styles.plans} role="radiogroup" aria-label="Choose a plan">
        {plans.map((p) => (
          <label key={p.plan} className={`${styles.plan} ${p.plan === plan ? styles.on : ""}`}>
            {p.plan === "combo" && <span className={styles.badge}>Best value</span>}
            <input type="radio" name="plan" value={p.plan} checked={p.plan === plan} onChange={() => setPlan(p.plan)} />
            <span className={styles.dot} aria-hidden="true" />
            <span className={styles.text}>
              <span className={styles.name}>{p.label}</span>
              <small>{p.note}</small>
            </span>
            <span className={styles.price}>
              {p.was > p.rupees && <s>₹{inr(p.was)}</s>}
              <b>₹{inr(p.rupees)}</b>
            </span>
          </label>
        ))}
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button type="button" className={`btn btn-primary ${styles.payBtn}`} onClick={pay} disabled={busy}>
        <LockIcon />
        {busy ? "Opening payment…" : `Pay ₹${inr(chosen.rupees)} securely`}
      </button>
      <p className={styles.small}>UPI · Cards · Netbanking · Wallets<br />Secured by Razorpay. We never see your card or UPI details.</p>
    </div>
  );
}

function LockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
