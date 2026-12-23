import { AutoScrollFrame } from "@/components/motion";
import { sampleUrl } from "../lib/samples";

/** Phone mockup that loads a real public sample site. */
export function HeroSample() {
  return (
    <AutoScrollFrame
      src={sampleUrl("royal", true)}
      title="A sample wedding website, Royal Palace theme"
      caption="A real sample · it scrolls itself, or scroll it"
    />
  );
}
