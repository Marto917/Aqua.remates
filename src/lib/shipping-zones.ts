import { prisma } from "@/lib/prisma";

export const DEFAULT_SHIPPING_RATES_ARS = {
  CABA: 6000,
  PBA: 10_000,
  /** Legado: fuera de BA ya no se cobra monto fijo (acuerdo entre partes). */
  OUTSIDE: 0,
} as const;

/** @deprecated Usar DEFAULT_SHIPPING_RATES_ARS / getShippingRates */
export const SHIPPING_RATES_ARS = DEFAULT_SHIPPING_RATES_ARS;

export type ShippingZone = keyof typeof DEFAULT_SHIPPING_RATES_ARS;

export type ShippingRates = Record<ShippingZone, number>;

export const SHIPPING_ZONE_LABELS: Record<ShippingZone, string> = {
  CABA: "Capital Federal",
  PBA: "Provincia de Buenos Aires",
  OUTSIDE: "Fuera de Buenos Aires",
};

/** Caballito (CABA) — referencia de distancia para tarifas PBA. */
export const CABALLITO_POSTAL_CODE = 1406;

/**
 * A partir de esta distancia (km) se suma extra sobre la tarifa base PBA.
 * Hasta ~25 km (GBA cercano) se cobra el base (ej. $10.000).
 */
export const PBA_NEAR_KM = 25;

/** Pesos ARS extra por cada km por encima de PBA_NEAR_KM. */
export const PBA_EXTRA_PER_KM = 250;

/** Tope de envío calculado dentro de PBA. */
export const PBA_MAX_RATE_ARS = 45_000;

/** Rangos de CP numéricos asociados a Provincia de Buenos Aires (sin CABA). */
const PBA_POSTAL_RANGES: [number, number][] = [
  [1600, 1999],
  [2700, 2999],
  [6000, 6999],
  [7000, 7999],
  [8000, 8187],
];

/**
 * Distancia aprox. por ruta desde Caballito según franjas de CP (sin API externa).
 * Valores orientativos para cotizar GBA e interior.
 */
const PBA_KM_BY_CP_BAND: { ranges: [number, number][]; km: number }[] = [
  // Primer cordón / GBA cercano
  { ranges: [[1600, 1689]], km: 18 }, // norte cercano (Vicente López, San Isidro…)
  { ranges: [[1700, 1789]], km: 22 }, // oeste cercano (Morón, Ramos, etc.)
  { ranges: [[1800, 1889]], km: 20 }, // sur cercano (Lanús, Lomas…)
  { ranges: [[1890, 1899]], km: 35 }, // sur un poco más lejos
  // La Plata y alrededores
  { ranges: [[1900, 1949]], km: 55 },
  { ranges: [[1950, 1999]], km: 70 },
  // Interior / norte provincia
  { ranges: [[2700, 2799]], km: 120 },
  { ranges: [[2800, 2999]], km: 160 },
  // Noroeste / centro
  { ranges: [[6000, 6499]], km: 280 },
  { ranges: [[6500, 6999]], km: 320 },
  // Atlántica / centro-sur
  { ranges: [[7000, 7599]], km: 250 },
  { ranges: [[7600, 7699]], km: 400 }, // Mar del Plata zona
  { ranges: [[7700, 7999]], km: 380 },
  // Sur
  { ranges: [[8000, 8187]], km: 650 }, // Bahía Blanca zona
];

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim();
}

function parsePostalCode(postalCode: string): number | null {
  const digits = postalCode.replace(/\D/g, "");
  if (digits.length < 4) return null;
  const cp = Number.parseInt(digits.slice(0, 4), 10);
  return Number.isFinite(cp) ? cp : null;
}

function isCabaProvince(province: string): boolean {
  const p = normalizeText(province);
  return (
    p.includes("capital federal") ||
    p === "caba" ||
    p.includes("ciudad autonoma") ||
    p.includes("c.a.b.a")
  );
}

function isPbaProvince(province: string): boolean {
  const p = normalizeText(province);
  if (isCabaProvince(province)) return false;
  return (
    p === "buenos aires" ||
    p.includes("provincia de buenos aires") ||
    p === "pba" ||
    p.includes("gran buenos aires") ||
    p === "gba"
  );
}

function isInRanges(cp: number, ranges: [number, number][]): boolean {
  return ranges.some(([min, max]) => cp >= min && cp <= max);
}

/** Detecta zona de envío según código postal (y provincia como respaldo). */
export function detectShippingZone(
  postalCode: string,
  province?: string | null,
): ShippingZone | null {
  const cp = parsePostalCode(postalCode);
  const prov = province?.trim() ?? "";

  if (cp != null && cp >= 1000 && cp <= 1439) {
    return "CABA";
  }

  if (prov && isCabaProvince(prov)) {
    return "CABA";
  }

  if (cp != null && isInRanges(cp, PBA_POSTAL_RANGES)) {
    return "PBA";
  }

  if (prov && isPbaProvince(prov)) {
    return "PBA";
  }

  if (cp != null) {
    return "OUTSIDE";
  }

  if (prov) {
    if (isCabaProvince(prov)) return "CABA";
    if (isPbaProvince(prov)) return "PBA";
    return "OUTSIDE";
  }

  return null;
}

/**
 * Estimación de km desde Caballito.
 * CABA → distancia corta por CP; PBA → franjas; fuera → null.
 */
export function estimateKmFromCaballito(
  postalCode: string,
  province?: string | null,
): number | null {
  const zone = detectShippingZone(postalCode, province);
  if (!zone) return null;

  const cp = parsePostalCode(postalCode);

  if (zone === "CABA") {
    if (cp == null) return 8;
    const delta = Math.abs(cp - CABALLITO_POSTAL_CODE);
    // Dentro de CABA: ~5–18 km según alejamiento del CP de Caballito
    return Math.min(18, Math.max(5, Math.round(5 + delta * 0.15)));
  }

  if (zone === "OUTSIDE") return null;

  if (cp != null) {
    for (const band of PBA_KM_BY_CP_BAND) {
      if (isInRanges(cp, band.ranges)) return band.km;
    }
  }

  // PBA sin CP preciso: asumir cordón medio
  return 40;
}

/**
 * Tarifa CABA = base admin.
 * PBA = base + $ por km encima de PBA_NEAR_KM (desde Caballito).
 * OUTSIDE = 0 (acuerdo entre partes; no usar este monto).
 */
export function computeShippingAmountForZone(
  zone: ShippingZone,
  rates: ShippingRates,
  distanceKm: number | null,
): number {
  if (zone === "CABA") return rates.CABA;
  if (zone === "OUTSIDE") return 0;

  const base = rates.PBA;
  const km = distanceKm ?? PBA_NEAR_KM;
  const extraKm = Math.max(0, km - PBA_NEAR_KM);
  const amount = base + Math.round(extraKm * PBA_EXTRA_PER_KM);
  return Math.min(PBA_MAX_RATE_ARS, Math.max(base, amount));
}

export async function getShippingRates(): Promise<ShippingRates> {
  try {
    const row = await prisma.storeSettings.findUnique({
      where: { id: "default" },
      select: {
        shippingRateCaba: true,
        shippingRatePba: true,
        shippingRateOutside: true,
      },
    });
    return {
      CABA: row?.shippingRateCaba ?? DEFAULT_SHIPPING_RATES_ARS.CABA,
      PBA: row?.shippingRatePba ?? DEFAULT_SHIPPING_RATES_ARS.PBA,
      OUTSIDE: 0,
    };
  } catch {
    return { ...DEFAULT_SHIPPING_RATES_ARS, OUTSIDE: 0 };
  }
}

/** @deprecated Preferí computeShippingAmountForZone con distancia. */
export function getShippingRateForZone(zone: ShippingZone, rates?: ShippingRates): number {
  const table = rates ?? DEFAULT_SHIPPING_RATES_ARS;
  if (zone === "OUTSIDE") return 0;
  return table[zone];
}
