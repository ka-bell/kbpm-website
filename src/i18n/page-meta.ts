import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "./routing";

/** Open Graph locale code for a site locale. */
export function ogLocale(locale: string) {
  return locale === "nl" ? "nl_NL" : "en_US";
}

/**
 * hreflang alternates + self-referencing canonical for a path without locale
 * prefix (e.g. `/about`). EN has no prefix; NL lives under `/nl`.
 */
export function localeAlternates(path: string, locale: string) {
  const normalized = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  const en = normalized || "/";
  const nl = `/nl${normalized}`;
  return {
    canonical: locale === "nl" ? nl : en,
    languages: { en, nl, "x-default": en } as Record<string, string>,
  };
}

/** Open Graph block that keeps og:locale and og:url on every page. */
export function openGraphFor(
  locale: string,
  path: string,
  title: string,
  description: string,
) {
  return {
    title,
    description,
    url: localeAlternates(path, locale).canonical,
    locale: ogLocale(locale),
    alternateLocale: [ogLocale(locale === "nl" ? "en" : "nl")],
    type: "website" as const,
  };
}

export async function pageMetadata({
  locale,
  namespace,
}: {
  locale: string;
  namespace: string;
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace });
  const path = t("path");
  return {
    title: t("title"),
    description: t("description"),
    openGraph: openGraphFor(locale, path, t("ogTitle"), t("ogDescription")),
    alternates: localeAlternates(path, locale),
  };
}

export function localeStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export type LocaleParams = { params: Promise<{ locale: string }> };

export async function resolveLocale(
  params: Promise<{ locale: string }>,
): Promise<AppLocale> {
  const { locale } = await params;
  return (routing.locales as readonly string[]).includes(locale)
    ? (locale as AppLocale)
    : routing.defaultLocale;
}
