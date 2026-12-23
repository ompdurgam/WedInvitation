import Link from "next/link";
import styles from "./WebsiteBuilder.module.css";

const IMPORT = "/studio/import";

/** Shown in place of steps 3+ on the public builder. */
export function SignInGate({ saved }: { saved: boolean }) {
  const signup = `/signup?next=${encodeURIComponent(`${IMPORT}?welcome=1`)}`;
  const login = `/login?next=${encodeURIComponent(IMPORT)}`;
  return (
    <div className={styles.gate}>
      <p className={styles.gateIcon} aria-hidden="true">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
      </p>
      <h3>Sign in to customise more</h3>
      <p className={styles.hint}>
        Add your love story, events, family, photos, venue and RSVP from your free account, then publish when you&apos;re ready.
      </p>
      <p className={styles.gateNote}>
        {saved ? "✓ Your intro and couple details are kept and open in your studio." : "Your details couldn't be kept in this browser, so you may need to fill them in again."}
      </p>
      <div className={styles.gateBtns}>
        <Link className="btn btn-primary" href={signup}>Create free account</Link>
        <Link className="btn btn-ghost" href={login}>Sign in</Link>
      </div>
    </div>
  );
}
