import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  getServiceOffering,
  legacyServiceRedirects,
  type ServiceSlug,
} from "@/components/site/service-offerings";
import { ServiceDetailPage } from "@/views/ServiceDetailPage";
import { redirect } from "@/i18n/navigation";
import { localeAlternates, openGraphFor, resolveLocale } from "@/i18n/page-meta";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, serviceLd } from "@/lib/structured-data";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = getServiceOffering(slug);
  if (!service) {
    return { title: "Service" };
  }
  const t = await getTranslations({
    locale,
    namespace: `Services.groups.${service.slug}`,
  });
  return {
    title: service.name,
    description: t("metaDescription"),
    openGraph: openGraphFor(
      locale,
      `/services/${service.slug}`,
      `${service.name} — KB+PM`,
      t("metaDescription"),
    ),
    alternates: localeAlternates(`/services/${service.slug}`, locale),
  };
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const resolved = await resolveLocale(Promise.resolve({ locale }));
  setRequestLocale(resolved);

  if (slug === "eu-first-infrastructure") {
    redirect({ href: "/european-first-infrastructure", locale: resolved });
  }
  if (slug === "go-to-market") {
    redirect({ href: "/go-to-market", locale: resolved });
  }
  const legacy = legacyServiceRedirects[slug];
  if (legacy) {
    redirect({ href: `/services/${legacy}`, locale: resolved });
  }

  const service = getServiceOffering(slug);
  if (!service) notFound();

  const t = await getTranslations({ locale: resolved, namespace: "Services" });
  const tc = await getTranslations({ locale: resolved, namespace: "Common" });
  const path = `/services/${service.slug}`;
  return (
    <>
      <JsonLd
        data={[
          serviceLd({
            locale: resolved,
            path,
            name: `${service.name} — KB+PM`,
            description: t(`groups.${service.slug}.metaDescription`),
          }),
          breadcrumbLd(resolved, [
            { name: tc("home"), path: "/" },
            { name: tc("allServices"), path: "/services" },
            { name: service.name, path },
          ]),
        ]}
      />
      <ServiceDetailPage service={service} />
    </>
  );
}
