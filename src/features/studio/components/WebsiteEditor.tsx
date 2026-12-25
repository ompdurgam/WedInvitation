"use client";

import { useCallback, useEffect, useState } from "react";
import type { PaymentGate } from "@/features/payments/lib/gate";
import type { Plan } from "@/features/payments/lib/plans";
import { WebsiteBuilder, type SiteData } from "@/features/website-builder";
import { coupleSlug, publicPath } from "../lib/slug";
import { EditorBar } from "./EditorBar";
import { websiteDetails } from "../lib/details";
import { PublishDialog } from "./PublishDialog";
import { useAutosave } from "./useAutosave";
import styles from "./studio.module.css";

export type EditorSite<T> = {
  id: string;
  slug: string;
  live: boolean;
  content: T;
  /** where the back arrow goes (an admin editing a customer's page returns to that customer) */
  back?: { href: string; label: string };
  /** whether publishing needs a payment first */
  payment: PaymentGate;
  /** open the publish window straight away, with this plan picked (from the pricing cards) */
  startPay?: Plan;
};

/** Arriving with ?pay=single|combo (from the pricing cards): open the publish window, then tidy the address bar. */
export function usePayOnArrival(startPay: Plan | undefined, open: () => void) {
  useEffect(() => {
    if (!startPay) return;
    open();
    const url = new URL(window.location.href);
    url.searchParams.delete("pay");
    window.history.replaceState(null, "", url);
    // once, on arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}


/** The website builder, saving to the couple's account as they type. */
/** `welcomeId`: just signed up from the public builder; show the User ID they'll sign in with. */
export function WebsiteEditor({ site, welcomeId }: { site: EditorSite<SiteData>; welcomeId?: string }) {
  const [data, setData] = useState(site.content);
  const [pub, setPub] = useState({ slug: site.slug, live: site.live });
  const [open, setOpen] = useState(false);
  const save = useAutosave(site.id, data);
  const openPublish = async () => { await save.flush(); setOpen(true); };
  const onChange = useCallback((n: { slug: string; live: boolean }) => setPub(n), []);
  usePayOnArrival(site.startPay, () => setOpen(true));

  return (
    <div className={styles.editorPage}>
      <EditorBar
        title={`${data.p1} & ${data.p2}`}
        status={save.status}
        error={save.error}
        onRetry={save.retry}
        live={pub.live ? publicPath("website", pub.slug) : null}
        onPublish={openPublish}
        back={site.back}
      />
      <div className={styles.editorWrap}>
        {welcomeId && (
          <p className={styles.welcome} role="status">
            Welcome! Your design is saved here. Sign in next time with your password and this User ID: <b className={styles.mono}>{welcomeId}</b>
          </p>
        )}
        <WebsiteBuilder
          data={data}
          onChange={setData}
          onPublish={openPublish}
          publishLabel={pub.live ? "Share your website →" : "Publish your website →"}
          publishNote={null}
        />
      </div>
      {open && (
        <PublishDialog
          siteId={site.id}
          kind="website"
          payment={site.payment}
          slug={pub.slug}
          live={pub.live}
          suggested={coupleSlug(data.p1, data.p2, data.date)}
          shareText={`${data.p1} & ${data.p2} are getting married! Our wedding website:`}
          details={websiteDetails(data)}
          onClose={() => setOpen(false)}
          onChange={onChange}
          plan={site.startPay}
        />
      )}
    </div>
  );
}
