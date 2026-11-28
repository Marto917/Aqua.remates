"use client";

import { useEffect } from "react";

type Props = {
  enabled: boolean;
};

const SNOWFLAKES = [
  { left: "6%", delay: "0s", duration: "14s", size: 5, opacity: 0.75 },
  { left: "14%", delay: "2.2s", duration: "17s", size: 7, opacity: 0.65 },
  { left: "22%", delay: "5s", duration: "13s", size: 4, opacity: 0.8 },
  { left: "31%", delay: "1s", duration: "16s", size: 6, opacity: 0.7 },
  { left: "40%", delay: "7s", duration: "15s", size: 8, opacity: 0.55 },
  { left: "48%", delay: "3.4s", duration: "18s", size: 4, opacity: 0.85 },
  { left: "57%", delay: "0.8s", duration: "12s", size: 6, opacity: 0.7 },
  { left: "66%", delay: "4.5s", duration: "16s", size: 5, opacity: 0.75 },
  { left: "74%", delay: "6.2s", duration: "14s", size: 4, opacity: 0.8 },
  { left: "82%", delay: "1.6s", duration: "19s", size: 7, opacity: 0.6 },
  { left: "90%", delay: "8s", duration: "13s", size: 5, opacity: 0.8 },
  { left: "96%", delay: "2.8s", duration: "15s", size: 4, opacity: 0.7 },
] as const;

/**
 * Capa visual liviana de Navidad. Se apaga desde Configuración (christmasDecorEnabled).
 * No reemplaza hero/carrusel/cinta: eso se carga en Promociones.
 */
export function ChristmasDecor({ enabled }: Props) {
  useEffect(() => {
    const root = document.body;
    if (enabled) {
      root.classList.add("aqua-xmas");
    } else {
      root.classList.remove("aqua-xmas");
    }
    return () => {
      root.classList.remove("aqua-xmas");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        className="aqua-xmas-banner relative z-[60] px-3 py-2 text-center text-[11px] font-semibold tracking-wide text-white sm:text-xs"
        role="status"
      >
        <span className="inline-flex items-center gap-2">
          <span className="aqua-xmas-sparkle" aria-hidden>
            ✦
          </span>
          Temporada navideña — regalos al mejor precio
          <span className="aqua-xmas-sparkle" aria-hidden>
            ✦
          </span>
        </span>
      </div>

      <div className="aqua-xmas-snow pointer-events-none fixed inset-0 z-[45] overflow-hidden" aria-hidden>
        {SNOWFLAKES.map((flake, i) => (
          <span
            key={i}
            className="aqua-xmas-flake absolute top-[-12px] rounded-full bg-white"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
            }}
          />
        ))}
      </div>

      <div className="aqua-xmas-corners pointer-events-none fixed inset-0 z-[44]" aria-hidden>
        <span className="aqua-xmas-corner aqua-xmas-corner--tl" />
        <span className="aqua-xmas-corner aqua-xmas-corner--tr" />
      </div>
    </>
  );
}
