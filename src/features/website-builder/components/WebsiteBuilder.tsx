"use client";

import { renderSiteHtml } from "../lib/siteHtml";
import type { SiteData } from "../lib/types";
import type { StepProps } from "./builder/fields";
import { CoupleStep, LookStep } from "./builder/steps/basics";
import { GalleryStep, GuestsStep, VenueStep } from "./builder/steps/details";
import { EventsStep, FamilyStep } from "./builder/steps/events";
import { PagesStep } from "./builder/steps/pages";
import { ReviewStep } from "./builder/steps/review";
import { StoryStep } from "./builder/steps/story";
import { SitePreview } from "./SitePreview";
import { StepEditor } from "./StepEditor";

export { Dots } from "./builder/steps/basics";

/** Builder steps, following the order guests read the site. */
const STEPS: { label: string; Step: (p: StepProps) => React.ReactNode }[] = [
  { label: "Intro", Step: LookStep },
  { label: "Welcome & couple", Step: CoupleStep },
  { label: "Love story", Step: StoryStep },
  { label: "Events", Step: EventsStep },
  { label: "Family", Step: FamilyStep },
  { label: "Gallery", Step: GalleryStep },
  { label: "Venue & dress", Step: VenueStep },
  { label: "RSVP & wishes", Step: GuestsStep },
  { label: "Your pages", Step: PagesStep },
];

type Props = {
  data: SiteData;
  onChange: (d: SiteData) => void;
  /** replaces the default "download the HTML file" publish */
  onPublish?: () => void;
  publishLabel?: string;
  /** small print under the publish button; null hides it */
  publishNote?: string | null;
  /** public builder: steps after the first `lockAfter` ask the visitor to sign in */
  lockAfter?: number;
  locked?: () => React.ReactNode;
};

export function WebsiteBuilder({ data, onChange, onPublish, publishLabel, publishNote, lockAfter, locked }: Props) {
  const set = (patch: Partial<SiteData>) => onChange({ ...data, ...patch });

  const download = () => {
    const html = renderSiteHtml(data, { baseUrl: window.location.origin });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    a.download = `${data.p1}-${data.p2}-wedding.html`.toLowerCase().replace(/\s+/g, "-");
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <StepEditor
      steps={[
        ...STEPS.map(({ label, Step }) => ({ label, render: () => <Step data={data} set={set} /> })),
        {
          label: "Review",
          render: () => (
            <ReviewStep data={data} set={set} onPublish={onPublish ?? download} publishLabel={publishLabel} publishNote={publishNote} />
          ),
        },
      ]}
      preview={() => <SitePreview data={data} title="Live preview" />}
      lockedFrom={lockAfter}
      locked={locked}
    />
  );
}
