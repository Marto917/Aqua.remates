import {
  type FreeShippingSettings,
  DEFAULT_FREE_SHIPPING,
  qualifiesForFreeShipping,
} from "@/lib/free-shipping";
import {
  computeShippingAmountForZone,
  detectShippingZone,
  estimateKmFromCaballito,
  getShippingRates,
  SHIPPING_ZONE_LABELS,
  type ShippingRates,
  type ShippingZone,
} from "@/lib/shipping-zones";

export type ShippingQuoteInput = {
  shippingMethod: "PICKUP" | "DELIVERY" | "SHIPPING_TO_COORDINATE";
  postalCode?: string | null;
  province?: string | null;
  subtotalAmount: number;
  cartCategoryIds: string[];
  freeShipping?: FreeShippingSettings;
  /** Si no se pasa, se usan los defaults (sync). Preferir resolveShippingQuote async. */
  rates?: ShippingRates;
};

export type ShippingQuote = {
  applies: boolean;
  zone: ShippingZone | null;
  zoneLabel: string | null;
  baseShippingAmount: number;
  shippingAmount: number;
  freeShipping: boolean;
  freeShippingReason: string | null;
  subtotalAmount: number;
  totalAmount: number;
  error: string | null;
  /** Distancia estimada desde Caballito (km). */
  distanceKm: number | null;
  /** Fuera de BA: el costo se coordina, no hay monto fijo. */
  requiresAgreement: boolean;
  agreementNote: string | null;
};

const OUTSIDE_AGREEMENT_NOTE =
  "Fuera de la provincia de Buenos Aires el envío se acuerda entre partes. Te contactamos para coordinar costo y modalidad.";

export function computeShippingQuote(input: ShippingQuoteInput): ShippingQuote {
  const freeShipping = input.freeShipping ?? DEFAULT_FREE_SHIPPING;
  const subtotalAmount = input.subtotalAmount;

  if (input.shippingMethod !== "DELIVERY") {
    return {
      applies: false,
      zone: null,
      zoneLabel: null,
      baseShippingAmount: 0,
      shippingAmount: 0,
      freeShipping: false,
      freeShippingReason: null,
      subtotalAmount,
      totalAmount: subtotalAmount,
      error: null,
      distanceKm: null,
      requiresAgreement: false,
      agreementNote: null,
    };
  }

  const zone = detectShippingZone(input.postalCode ?? "", input.province);
  if (!zone) {
    return {
      applies: true,
      zone: null,
      zoneLabel: null,
      baseShippingAmount: 0,
      shippingAmount: 0,
      freeShipping: false,
      freeShippingReason: null,
      subtotalAmount,
      totalAmount: subtotalAmount,
      error: "No pudimos calcular el envío. Revisá el código postal.",
      distanceKm: null,
      requiresAgreement: false,
      agreementNote: null,
    };
  }

  const distanceKm = estimateKmFromCaballito(input.postalCode ?? "", input.province);

  if (zone === "OUTSIDE") {
    return {
      applies: true,
      zone,
      zoneLabel: SHIPPING_ZONE_LABELS.OUTSIDE,
      baseShippingAmount: 0,
      shippingAmount: 0,
      freeShipping: false,
      freeShippingReason: null,
      subtotalAmount,
      totalAmount: subtotalAmount,
      error: null,
      distanceKm: null,
      requiresAgreement: true,
      agreementNote: OUTSIDE_AGREEMENT_NOTE,
    };
  }

  const baseShippingAmount = computeShippingAmountForZone(zone, input.rates ?? {
    CABA: 6000,
    PBA: 10_000,
    OUTSIDE: 0,
  }, distanceKm);

  const { free, reason } = qualifiesForFreeShipping(
    freeShipping,
    subtotalAmount,
    input.cartCategoryIds,
  );
  const shippingAmount = free ? 0 : baseShippingAmount;

  return {
    applies: true,
    zone,
    zoneLabel:
      zone === "PBA" && distanceKm != null && distanceKm > 25
        ? `${SHIPPING_ZONE_LABELS.PBA} (~${distanceKm} km desde Caballito)`
        : SHIPPING_ZONE_LABELS[zone],
    baseShippingAmount,
    shippingAmount,
    freeShipping: free,
    freeShippingReason: reason,
    subtotalAmount,
    totalAmount: subtotalAmount + shippingAmount,
    error: null,
    distanceKm,
    requiresAgreement: false,
    agreementNote: null,
  };
}

/** Quote con tarifas cargadas desde la config de la tienda. */
export async function resolveShippingQuote(
  input: Omit<ShippingQuoteInput, "rates">,
): Promise<ShippingQuote> {
  const rates = await getShippingRates();
  return computeShippingQuote({ ...input, rates });
}
