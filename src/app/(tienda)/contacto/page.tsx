import Link from "next/link";
import { formatWhatsAppHref, normalizeSocialUrl } from "@/lib/brand-contact";
import { getStoreBranches } from "@/lib/store-branches";
import { getStoreSettings } from "@/lib/store-settings";

export default async function ContactoPage() {
  const settings = await getStoreSettings();
  const phone = settings.storePhone?.trim() || "1161153502";
  const waHref = formatWhatsAppHref(phone);
  const branches = getStoreBranches(settings);
  const instagram =
    normalizeSocialUrl(settings.storeInstagram, "instagram") ??
    "https://www.instagram.com/aqua.remates/";

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-dark/70">
          Aqua Remates
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Contacto
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Escribinos por WhatsApp o seguinos en redes. Te respondemos a la brevedad.
        </p>
      </div>

      <section className="space-y-5 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-white to-brand-muted/40 p-6 shadow-sm sm:p-8">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Teléfono</h2>
          <p className="mt-1 text-lg font-medium text-slate-900">{phone}</p>
        </div>

        {branches.length > 0 ? (
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Sucursales
            </h2>
            <ul className="mt-3 space-y-3">
              {branches.map((b) => (
                <li
                  key={`${b.name}-${b.address}`}
                  className="rounded-xl border border-slate-200/80 bg-white/80 px-4 py-3"
                >
                  <p className="font-semibold text-slate-900">
                    {b.name}
                    {b.isPickup ? (
                      <span className="ml-2 text-[10px] font-bold uppercase tracking-wide text-brand-dark">
                        Retiro
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-sm text-slate-700">{b.address}</p>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3 pt-1">
          {waHref ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1ebe57]"
            >
              Escribir por WhatsApp
            </a>
          ) : null}
          <a
            href={instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Instagram
          </a>
          <Link
            href="/locales"
            className="inline-flex rounded-full border border-brand px-5 py-2.5 text-sm font-semibold text-brand-dark hover:bg-brand/5"
          >
            Ver locales
          </Link>
        </div>
      </section>
    </div>
  );
}
