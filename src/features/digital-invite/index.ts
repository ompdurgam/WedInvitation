// Public API of the digital-invite feature. Import from "@/features/digital-invite" only.
export { InvitationRenderer } from "./components/InvitationRenderer";
export { DesignCatalog } from "./components/DesignCatalog";
export { DESIGNS, ALL_SLUGS, designSlug, resolveSlug } from "./designs/registry";
export type { DesignSpec, ColorVariant } from "./designs/types";
export { invite } from "./lib/invite";
