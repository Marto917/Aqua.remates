"use client";

import { useMemo, useState } from "react";
import { FreeShippingBadge } from "@/components/FreeShippingBadge";
import { ProductImage } from "@/components/ProductImage";
import { ProductPriceBlock } from "@/components/ProductPriceBlock";
import { ProductShareMenu } from "@/components/ProductShareMenu";
import { useCart } from "@/contexts/cart-context";
import { useStoreSettings } from "@/contexts/store-settings-context";
import { colorLabelToDisplayName } from "@/lib/color-display";
import { swatchColorForLabel } from "@/lib/color-swatch";
import { resolveProductImageUrl } from "@/lib/product-images";
import { getProductFreeShippingDisplay } from "@/lib/free-shipping";
import { getProductPromoDisplay } from "@/lib/product-promo";
import { getListPrice, getTransferPrice } from "@/lib/store-pricing";

type VariantImage = {
  imageUrl: string;
  imagePosition?: string | null;
  imageScale?: unknown;
};

type Variant = {
  id: string;
  colorLabel: string;
  imageUrl: string | null;
  imagePosition?: string | null;
  imageScale?: unknown;
  gallery?: VariantImage[];
};

type Product = {
  id: string;
  name: string;
  imageUrl: string;
  imagePosition?: string | null;
  imageScale?: unknown;
  listPrice: unknown;
  categoryId: string;
};

type ProductAddToCartProps = {
  product: Product;
  variants: Variant[];
  title: string;
  categoryLabel: string;
  shortDescription: string;
  reviewAverage: number | null;
  reviewCount: number;
};

function StarsDisplay({ rating }: { rating: number }) {
  return (
    <span className="text-base text-amber-400" aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i}>{i < Math.round(rating) ? "★" : "☆"}</span>
      ))}
    </span>
  );
}

export function ProductAddToCart({
  product,
  variants,
  title,
  categoryLabel,
  shortDescription,
  reviewAverage,
  reviewCount,
}: ProductAddToCartProps) {
  const [variantId, setVariantId] = useState(variants[0]?.id ?? "");
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { addLine, hydrated } = useCart();
  const settings = useStoreSettings();
  const freeShipping = getProductFreeShippingDisplay(
    product.categoryId,
    settings.freeShipping,
  );

  const selected = variants.find((v) => v.id === variantId) ?? variants[0];

  const galleryImages = useMemo(() => {
    if (!selected) return [];
    const main: VariantImage = {
      imageUrl: selected.imageUrl || product.imageUrl,
      imagePosition: selected.imagePosition ?? product.imagePosition,
      imageScale: selected.imageScale ?? product.imageScale,
    };
    const extra = (selected.gallery ?? []).filter((g) => g.imageUrl);
    const all = [main, ...extra];
    const seen = new Set<string>();
    return all.filter((img) => {
      const key = img.imageUrl;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [selected, product]);

  const activeImage = galleryImages[galleryIndex] ?? galleryImages[0];
  const displayImage = resolveProductImageUrl(activeImage?.imageUrl || product.imageUrl);
  const imagePosition = activeImage?.imagePosition ?? product.imagePosition;
  const imageScale = Number(activeImage?.imageScale ?? product.imageScale ?? 1);

  const pricing = useMemo(
    () => ({
      listPrice: getListPrice(product),
      transferPrice: getTransferPrice(product, settings.catalogPromo),
    }),
    [product, settings.catalogPromo],
  );
  const promo = useMemo(
    () => getProductPromoDisplay(product, settings.catalogPromo),
    [product, settings.catalogPromo],
  );

  if (!selected) {
    return <p className="text-sm text-rose-600">No hay variantes disponibles.</p>;
  }

  const colorName = colorLabelToDisplayName(selected.colorLabel);

  function handleVariantChange(id: string) {
    setVariantId(id);
    setGalleryIndex(0);
  }

  function handleAdd() {
    const discountPercent =
      promo.showPromoPrice && pricing.listPrice > 0
        ? Math.round((1 - pricing.transferPrice / pricing.listPrice) * 100)
        : promo.badgePercent ?? 0;
    addLine({
      variantId: selected.id,
      productId: product.id,
      productName: title,
      colorLabel: colorLabelToDisplayName(selected.colorLabel),
      imageUrl: resolveProductImageUrl(selected.imageUrl || product.imageUrl),
      categoryId: product.categoryId,
      listPrice: pricing.listPrice,
      transferPrice: pricing.transferPrice,
      discountPercent,
      quantity: qty,
    });
    setAdded(true);
    setQty(1);
    setTimeout(() => setAdded(false), 2500);
  }

  function prevImage() {
    setGalleryIndex((i) => (i - 1 + galleryImages.length) % galleryImages.length);
  }

  function nextImage() {
    setGalleryIndex((i) => (i + 1) % galleryImages.length);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start lg:gap-12">
      <div className="relative space-y-3">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-gradient-to-b from-slate-50 to-brand-muted/50 ring-1 ring-slate-200/70 lg:sticky lg:top-24">
          <ProductImage
            src={displayImage}
            alt={title}
            position={imagePosition}
            scale={imageScale}
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />
          <div className="absolute right-3 top-3 z-10">
            <ProductShareMenu title={title} />
          </div>
          {promo.showBadge && promo.badgePercent ? (
            <div className="absolute left-3 top-3 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-rose-600 text-sm font-bold text-white shadow-md">
              -{promo.badgePercent}%
            </div>
          ) : null}
          {galleryImages.length > 1 ? (
            <>
              <button
                type="button"
                onClick={prevImage}
                className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-xl text-slate-800 shadow-md ring-1 ring-slate-200/80 hover:bg-white"
                aria-label="Foto anterior"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={nextImage}
                className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-xl text-slate-800 shadow-md ring-1 ring-slate-200/80 hover:bg-white"
                aria-label="Foto siguiente"
              >
                ›
              </button>
            </>
          ) : null}
        </div>
        {galleryImages.length > 1 ? (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {galleryImages.map((img, idx) => (
              <button
                key={`${img.imageUrl}-${idx}`}
                type="button"
                onClick={() => setGalleryIndex(idx)}
                className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-50 ring-2 transition ${
                  galleryIndex === idx
                    ? "ring-brand-dark"
                    : "ring-slate-200/80 hover:ring-slate-300"
                }`}
              >
                <ProductImage
                  src={resolveProductImageUrl(img.imageUrl)}
                  alt=""
                  position={img.imagePosition}
                  scale={Number(img.imageScale ?? 1)}
                  sizes="64px"
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="space-y-6 lg:pt-1">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-dark/80">
            {categoryLabel}
          </p>
          <h1 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:text-[2rem]">
            {title}
          </h1>
          {shortDescription ? (
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              {shortDescription}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          {reviewAverage != null && reviewCount > 0 ? (
            <>
              <StarsDisplay rating={reviewAverage} />
              <span className="font-semibold text-slate-800">{reviewAverage.toFixed(1)}</span>
              <a
                href="#opiniones-producto"
                className="font-medium text-brand-dark underline-offset-2 hover:underline"
              >
                {reviewCount} {reviewCount === 1 ? "calificación" : "calificaciones"}
              </a>
            </>
          ) : (
            <a
              href="#opiniones-producto"
              className="text-sm font-medium text-brand-dark underline-offset-2 hover:underline"
            >
              Sé el primero en calificar
            </a>
          )}
        </div>

        <ProductPriceBlock product={product} size="detail" showMercadoPago />

        {freeShipping ? (
          <FreeShippingBadge display={freeShipping} variant="inline" />
        ) : null}

        <div className="space-y-3 border-t border-slate-200/80 pt-5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-slate-800">Color</p>
            <p className="text-sm text-slate-600">{colorName}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {variants.map((v) => {
              const isPicked = v.id === variantId;
              const bg = swatchColorForLabel(v.colorLabel);
              const name = colorLabelToDisplayName(v.colorLabel);
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleVariantChange(v.id)}
                  title={name}
                  aria-label={`Color ${name}`}
                  aria-pressed={isPicked}
                  className={`flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-[inset_0_0_0_1px_rgba(15,23,42,0.08)] transition ${
                    isPicked
                      ? "border-brand-dark ring-2 ring-brand/40 ring-offset-2"
                      : "border-white hover:border-slate-300"
                  }`}
                  style={{ backgroundColor: bg }}
                />
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-4 border-t border-slate-200/80 pt-5">
          <label className="block text-sm font-semibold text-slate-800">
            Cantidad
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              className="mt-2 block w-24 rounded-xl border border-slate-200 bg-white px-3 py-3 text-center text-base font-medium shadow-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
          </label>
        </div>

        <button
          type="button"
          disabled={!hydrated}
          onClick={handleAdd}
          className={`w-full rounded-full py-4 text-base font-semibold tracking-wide text-white shadow-md transition disabled:opacity-60 ${
            added
              ? "bg-emerald-600 hover:bg-emerald-700"
              : "bg-brand hover:bg-brand-dark hover:shadow-lg"
          }`}
        >
          {!hydrated ? "Cargando carrito…" : added ? "Agregado al carrito" : "Agregar al carrito"}
        </button>
      </div>
    </div>
  );
}
