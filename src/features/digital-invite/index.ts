// Public API of the digital-invite feature. Import from "@/features/digital-invite" only.
export { InvitationRenderer } from "./components/InvitationRenderer";
export { DesignCatalog } from "./components/DesignCatalog";
export { DESIGNS, ALL_SLUGS, designSlug, resolveSlug, resolveDesign } from "./designs/registry";
export { mediaFor } from "./designs/media";
export type { DesignSpec, ColorVariant, Faith } from "./designs/types";
export { FAITH_LABELS, OPENINGS, OPENING_LABELS } from "./designs/types";
export type { Opening } from "./designs/types";
export { invite, defaultInviteData } from "./lib/invite";
export { publicInviteData } from "./lib/public";
export type { InviteData, InviteSection } from "./lib/types";
