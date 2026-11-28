"use client";

import { FormEvent, useState } from "react";
import type { ShippingRates } from "@/lib/shipping-zones";
import {
  PBA_EXTRA_PER_KM,
  PBA_NEAR_KM,
  SHIPPING_ZONE_LABELS,
} from "@/lib/shipping-zones";

type Props = {
  initial: ShippingRates;
};

export function AdminShippingRatesForm({ initial }: Props) {
  const [caba, setCaba] = useState(String(initial.CABA));
  const [pba, setPba] = useState(String(initial.PBA));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setOk(false);
    const res = await fetch("/api/admin/shipping-rates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shippingRateCaba: Number(caba),
        shippingRatePba: Number(pba),
        // Fuera de BA: acuerdo entre partes (monto 0 en cotización).
        shippingRateOutside: 0,
      }),
    });
    const data = (await res.json()) as { error?: string; rates?: ShippingRates };
    setSaving(false);
    if (!res.ok) {
      setError(data.error ?? "No se pudo guardar.");
      return;
    }
    if (data.rates) {
      setCaba(String(data.rates.CABA));
      setPba(String(data.rates.PBA));
    }
    setOk(true);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Costos de envío a domicilio</h2>
        <p className="mt-1 text-sm text-slate-600">
          Referencia: <strong>Caballito</strong>. CABA usa el monto fijo. Provincia arranca en el
          base y suma ${PBA_EXTRA_PER_KM.toLocaleString("es-AR")} por km a partir de {PBA_NEAR_KM}{" "}
          km. Fuera de Buenos Aires: acuerdo entre partes (sin monto fijo).
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          <span className="font-medium text-slate-700">{SHIPPING_ZONE_LABELS.CABA}</span>
          <span className="mt-0.5 block text-xs text-slate-500">Fijo (zona Caballito / CABA)</span>
          <input
            type="number"
            min={0}
            step={100}
            required
            value={caba}
            onChange={(e) => setCaba(e.target.value)}
            className="mt-1 w-full rounded-md border px-3 py-2"
          />
        </label>
        <label className="text-sm">
          <span className="font-medium text-slate-700">{SHIPPING_ZONE_LABELS.PBA} (base)</span>
          <span className="mt-0.5 block text-xs text-slate-500">
            Hasta ~{PBA_NEAR_KM} km; luego +${PBA_EXTRA_PER_KM} / km
          </span>
          <input
            type="number"
            min={0}
            step={100}
            required
            value={pba}
            onChange={(e) => setPba(e.target.value)}
            className="mt-1 w-full rounded-md border px-3 py-2"
          />
        </label>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
        <p className="font-semibold">{SHIPPING_ZONE_LABELS.OUTSIDE}</p>
        <p className="mt-1 text-xs leading-relaxed">
          No se cotiza un precio fijo. En el checkout el cliente ve “acuerdo entre partes” y el
          staff coordina el costo.
        </p>
      </div>

      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      {ok ? <p className="text-sm text-emerald-700">Tarifas guardadas.</p> : null}

      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {saving ? "Guardando…" : "Guardar costos de envío"}
      </button>
    </form>
  );
}
