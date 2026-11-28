import Link from "next/link";
import { formatWhatsAppHref } from "@/lib/brand-contact";
import { getStoreBranches } from "@/lib/store-branches";
import { getStoreSettings } from "@/lib/store-settings";

export default async function LocalesPage() {
  const settings = await getStoreSettings();
  const phone = settings.storePhone?.trim() || "1161153502";
  const waHref = formatWhatsAppHref(phone);
  const branches = getStoreBranches(settings);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-dark/70">
          Aqua Remates
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Locales
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Encontranos en nuestros puntos de atención. El retiro de pedidos online se coordina en la
          casa central.
        </p>
      </div>

      {branches.length === 0 ? (
        <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-sm backdrop-blur">
          <p className="text-sm text-slate-600">
            Pronto publicaremos las direcciones. Mientras tanto escribinos por WhatsApp.
          </p>
          {waHref ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1ebe57]"
            >
              WhatsApp
            </a>
          ) : null}
        </section>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {branches.map((branch) => {
            const mapsQuery = encodeURIComponent(branch.address);
            return (
              <section
                key={`${branch.name}-${branch.address}`}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-gradient-to-b from-white to-brand-muted/30 p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-semibold text-slate-900">{branch.name}</h2>
                  {branch.isPickup ? (
                    <span className="rounded-full bg-brand/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-dark">
                      Retiro de pedidos
                    </span>
                  ) : null}
                </div>
                <p className="mt-3 flex-1 text-base leading-relaxed text-slate-800">{branch.address}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {waHref ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1ebe57]"
                    >
                      WhatsApp
                    </a>
                  ) : null}
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Ver en Maps
                  </a>
                </div>
              </section>
            );
          })}
        </div>
      )}

      <Link
        href="/contacto"
        className="inline-flex text-sm font-semibold text-brand-dark underline-offset-4 hover:underline"
      >
        Ir a contacto
      </Link>
    </div>
  );
}
