import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getServiceDetail } from "@/components/site/service-details";
import { ServiceOfferPage } from "@/views/ServiceOfferPage";
import { localizeServiceOffer } from "@/i18n/localize";
import { localeAlternates, openGraphFor, resolveLocale } from "@/i18n/page-meta";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, serviceLd } from "@/lib/structured-data";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const raw = getServiceDetail(slug);
  if (!raw) return { title: "Service" };
  const offer = localizeServiceOffer(raw, locale);
  return {
    title: offer.name,
    description: offer.subhead,
    openGraph: openGraphFor(
      locale,
      `/services/offer/${offer.slug}`,
      `${offer.name} — KB+PM`,
      offer.subhead,
    ),
    alternates: localeAlternates(`/services/offer/${offer.slug}`, locale),
  };
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const resolved = await resolveLocale(Promise.resolve({ locale }));
  setRequestLocale(resolved);
  const offer = getServiceDetail(slug);
  if (!offer) notFound();
  const local = localizeServiceOffer(offer, resolved);
  const tc = await getTranslations({ locale: resolved, namespace: "Common" });
  const path = `/services/offer/${offer.slug}`;
  return (
    <>
      <JsonLd
        data={[
          serviceLd({
            locale: resolved,
            path,
            name: local.name,
            description: local.subhead,
          }),
          breadcrumbLd(resolved, [
            { name: tc("home"), path: "/" },
            { name: tc("allServices"), path: "/services" },
            { name: local.name, path },
          ]),
        ]}
      />
      <ServiceOfferPage offer={offer} />
    </>
  );
}
