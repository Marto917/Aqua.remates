"use client";

import { useStoreSettings } from "@/contexts/store-settings-context";
import { getStorePriceDisplay } from "@/lib/product-pricing-display";
import { getProductPromoDisplay } from "@/lib/product-promo";

type Props = {
  product: {
    listPrice: unknown;
    categoryId?: string | null;
  };
  size?: "card" | "detail";
  showMercadoPago?: boolean;
};

export function ProductPriceBlock({
  product,
  size = "card",
  showMercadoPago = false,
}: Props) {
  const settings = useStoreSettings();
  const { listFormatted, transferFormatted, mercadoPagoFormatted, showListAndTransfer } =
    getStorePriceDisplay(product, settings.catalogPromo);
  const promo = getProductPromoDisplay(product, settings.catalogPromo);
  const displayPrice = promo.showPromoPrice ? promo.promoPriceFormatted! : transferFormatted;
  const transferLabel = promo.showPromoPrice ? "Promo transferencia" : "Con transferencia";

  if (size === "detail") {
    return (
      <div className="space-y-3 rounded-2xl border border-brand/15 bg-gradient-to-br from-white to-brand-muted/50 p-5 shadow-sm">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <div>
            <p className="font-display text-3xl font-semibold tracking-tight text-brand-dark sm:text-4xl">
              {displayPrice}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-dark/80">
              {transferLabel}
            </p>
          </div>
          {showListAndTransfer ? (
            <div className="pb-1">
              <p className="text-lg font-medium text-slate-400 line-through decoration-slate-300">
                {listFormatted}
              </p>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-500">
                Precio de lista
              </p>
            </div>
          ) : null}
        </div>
        {showMercadoPago ? (
          <p className="border-t border-brand/10 pt-3 text-sm text-slate-600">
            Mercado Pago:{" "}
            <span className="font-semibold text-slate-800">{mercadoPagoFormatted}</span>
            <span className="text-slate-500"> (precio de lista)</span>
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-0.5 text-center">
      <p
        className={
          showListAndTransfer
            ? "font-display text-base font-semibold text-brand-dark sm:text-lg"
            : "font-display text-base font-semibold text-slate-900 sm:text-lg"
        }
      >
        {displayPrice}
      </p>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-brand-dark/80">
        {transferLabel}
      </p>
      {showListAndTransfer ? (
        <p className="text-[11px] text-slate-400 line-through">{listFormatted}</p>
      ) : null}
    </div>
  );
}
