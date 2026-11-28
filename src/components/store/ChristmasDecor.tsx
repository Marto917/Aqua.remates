"use client";

import { useEffect } from "react";

type Props = {
  enabled: boolean;
};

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
    <div
      className="aqua-xmas-banner relative z-[60] px-3 py-2 text-center text-[11px] font-semibold tracking-wide text-white sm:text-xs"
      role="status"
    >
      <span className="inline-flex items-center gap-2">
        <span aria-hidden>✦</span>
        Temporada de remates — regalos con precio claro
        <span aria-hidden>✦</span>
      </span>
    </div>
  );
}
