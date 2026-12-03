import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { getCase } from "@/components/site/cases-data";
import { WorkCasePage } from "@/views/WorkCasePage";
import { localizeCaseMeta } from "@/i18n/localize";
import { localeAlternates, openGraphFor, resolveLocale } from "@/i18n/page-meta";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, caseLd } from "@/lib/structured-data";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const raw = getCase(slug);
  if (!raw) return { title: "Case" };
  const c = localizeCaseMeta(raw, locale);
  return {
    title: c.client,
    description: c.outcome,
    openGraph: openGraphFor(
      locale,
      `/work/${c.slug}`,
      `${c.client} — KB+PM`,
      c.outcome,
    ),
    alternates: localeAlternates(`/work/${c.slug}`, locale),
  };
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const resolved = await resolveLocale(Promise.resolve({ locale }));
  setRequestLocale(resolved);
  const c = getCase(slug);
  if (!c) notFound();
  const local = localizeCaseMeta(c, resolved);
  const tc = await getTranslations({ locale: resolved, namespace: "Common" });
  const tn = await getTranslations({ locale: resolved, namespace: "Nav" });
  const path = `/work/${c.slug}`;
  return (
    <>
      <JsonLd
        data={[
          caseLd({
            locale: resolved,
            path,
            client: local.client,
            title: local.title,
            description: local.outcome,
            year: local.year,
          }),
          breadcrumbLd(resolved, [
            { name: tc("home"), path: "/" },
            { name: tn("work"), path: "/work" },
            { name: local.client, path },
          ]),
        ]}
      />
      <WorkCasePage c={c} />
    </>
  );
}
