"use client";

import { useDeferredValue, useMemo } from "react";
import { renderSiteHtml } from "../lib/siteHtml";
import type { SiteData } from "../lib/types";
import { useMounted } from "@/hooks/useMounted";

/** Renders the guest site inside a sandboxed iframe. */
export function SitePreview({ data, title, className, style }: {
  data: SiteData;
  title: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const mounted = useMounted();
  const deferred = useDeferredValue(data);
  const html = useMemo(() => renderSiteHtml(deferred, { preview: true }), [deferred]);

  return (
    <iframe
      title={title}
      className={className}
      style={{ width: "100%", height: "100%", border: 0, display: "block", ...style }}
      sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
      srcDoc={mounted ? html : ""}
    />
  );
}
