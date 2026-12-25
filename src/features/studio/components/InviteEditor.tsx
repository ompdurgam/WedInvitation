"use client";

import { useCallback, useState } from "react";
import type { InviteData } from "@/features/digital-invite";
import { StepEditor } from "@/features/website-builder";
import { coupleSlug, publicPath } from "../lib/slug";
import { EditorBar } from "./EditorBar";
import { CoupleStep, DesignStep, FinishStep, GiftStep, PlanStep, TravelStep, VenuesStep } from "./invite-steps";
import { InvitePreviewFrame } from "./InvitePreviewFrame";
import { inviteDetails } from "../lib/details";
import { PublishDialog } from "./PublishDialog";
import { useAutosave } from "./useAutosave";
import { usePayOnArrival, type EditorSite } from "./WebsiteEditor";
import styles from "./studio.module.css";

/** Digital-invitation editor: steps on the left, the real invitation on a phone on the right. */
export function InviteEditor({ site }: { site: EditorSite<InviteData> }) {
  const [data, setData] = useState(site.content);
  const [pub, setPub] = useState({ slug: site.slug, live: site.live });
  const [open, setOpen] = useState(false);
  const save = useAutosave(site.id, data);
  const set = (patch: Partial<InviteData>) => setData((d) => ({ ...d, ...patch }));
  const openPublish = async () => { await save.flush(); setOpen(true); };
  const onChange = useCallback((n: { slug: string; live: boolean }) => setPub(n), []);
  usePayOnArrival(site.startPay, () => setOpen(true));
  const props = { data, set };

  return (
    <div className={styles.editorPage}>
      <EditorBar
        title={`${data.one} & ${data.two}`}
        status={save.status}
        error={save.error}
        onRetry={save.retry}
        live={pub.live ? publicPath("digital_invite", pub.slug) : null}
        onPublish={openPublish}
        back={site.back}
      />
      <div className={styles.editorWrap}>
        <StepEditor
          devices={["phone"]}
          steps={[
            { label: "Design", render: () => <DesignStep {...props} /> },
            { label: "Couple & date", render: () => <CoupleStep {...props} /> },
            { label: "Venues", render: () => <VenuesStep {...props} /> },
            { label: "Dress & travel", render: () => <TravelStep {...props} /> },
            { label: "Day & photos", render: () => <PlanStep {...props} /> },
            { label: "RSVP & gift", render: () => <GiftStep {...props} /> },
            { label: "Finish", render: () => <FinishStep {...props} onPublish={openPublish} live={pub.live} /> },
          ]}
          preview={() => <InvitePreviewFrame data={data} />}
        />
      </div>
      {open && (
        <PublishDialog
          siteId={site.id}
          kind="digital_invite"
          payment={site.payment}
          slug={pub.slug}
          live={pub.live}
          suggested={coupleSlug(data.one, data.two, data.date)}
          shareText={`${data.one} & ${data.two} are getting married! Open our invitation:`}
          details={inviteDetails(data)}
          onClose={() => setOpen(false)}
          onChange={onChange}
          plan={site.startPay}
        />
      )}
    </div>
  );
}
