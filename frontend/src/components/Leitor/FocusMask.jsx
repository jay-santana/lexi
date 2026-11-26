import { useState, useEffect } from "react";
import "./FocusMask.css";

function FocusMask({ enabled, bandHeight = 110 }) {
  const [centerY, setCenterY] = useState(() =>
    typeof window !== "undefined" ? Math.round(window.innerHeight * 0.45) : 340
  );

  useEffect(() => {
    if (!enabled) return undefined;

    const handlePointerMove = (event) => {
      setCenterY(event.clientY);
    };

    const handleTouchMove = (event) => {
      if (event.touches?.[0]) {
        setCenterY(event.touches[0].clientY);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [enabled]);

  if (!enabled) return null;

  const halfBand = bandHeight / 2;
  const topHeight = Math.max(0, centerY - halfBand);
  const bottomTop = Math.max(0, centerY + halfBand);

  return (
    <div className="focus-mask" aria-hidden="true">
      <div
        className="focus-mask__shade focus-mask__shade--top"
        style={{ height: `${topHeight}px` }}
      />
      <div
        className="focus-mask__band"
        style={{
          top: `${topHeight}px`,
          height: `${bandHeight}px`,
        }}
      />
      <div
        className="focus-mask__shade focus-mask__shade--bottom"
        style={{ top: `${bottomTop}px` }}
      />
    </div>
  );
}

export default FocusMask;
