"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { CARD_H, CARD_W, drawCard, loadBrandMark, readCardFonts, type CardDetails } from "../lib/drawCard";
import type { CardTemplate } from "../lib/templates";

type Props = {
  template: CardTemplate;
  details: CardDetails;
  /** Only draw once scrolled near the viewport (for large galleries). */
  lazy?: boolean;
  className?: string;
  label?: string;
};

/** A 1080×1920 canvas that redraws whenever the template or details change. */
export const CardCanvas = forwardRef<HTMLCanvasElement | null, Props>(function CardCanvas(
  { template, details, lazy = false, className, label },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(!lazy);
  useImperativeHandle(ref, () => canvasRef.current as HTMLCanvasElement);

  useEffect(() => {
    if (visible || !canvasRef.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(canvasRef.current);
    return () => io.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    Promise.all([loadBrandMark(), document.fonts.ready]).then(([mark]) => {
      if (!cancelled && canvasRef.current) drawCard(canvasRef.current, template, details, readCardFonts(), mark);
    });
    return () => {
      cancelled = true;
    };
  }, [visible, template, details]);

  return <canvas ref={canvasRef} width={CARD_W} height={CARD_H} className={className} role="img" aria-label={label ?? `${template.name} invitation`} />;
});
