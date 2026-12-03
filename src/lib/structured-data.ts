import { getSiteUrl, localizedPath } from "@/i18n/site";
import type { AppLocale } from "@/i18n/routing";

/** Schema.org JSON-LD builders. Keep facts here in one place. */

const ORG_ID = () => `${getSiteUrl()}/#organization`;

export function organizationLd(locale: AppLocale) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": ORG_ID(),
    name: "Kbell & Postman",
    alternateName: "KB+PM",
    url: `${base}${localizedPath(locale, "/")}`,
    email: "info@kbpm.nl",
    telephone: "+31648403436",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Jan van Galenstraat 122",
      postalCode: "1056 CA",
      addressLocality: "Amsterdam",
      addressCountry: "NL",
    },
    areaServed: [
      { "@type": "Country", name: "Netherlands" },
      { "@type": "Place", name: "European Union" },
    ],
    founder: [
      { "@type": "Person", name: "Karissa" },
      { "@type": "Person", name: "Alex" },
    ],
    // TODO: add the real LinkedIn and Instagram profile URLs (footer links are still "#").
    // sameAs: ["https://www.linkedin.com/company/…", "https://www.instagram.com/…"],
  };
}

export function serviceLd({
  locale,
  path,
  name,
  description,
}: {
  locale: AppLocale;
  path: string;
  name: string;
  description: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    url: `${getSiteUrl()}${localizedPath(locale, path)}`,
    provider: { "@id": ORG_ID() },
    areaServed: [
      { "@type": "Country", name: "Netherlands" },
      { "@type": "Place", name: "European Union" },
    ],
    inLanguage: locale,
  };
}

export function caseLd({
  locale,
  path,
  client,
  title,
  description,
  year,
}: {
  locale: AppLocale;
  path: string;
  client: string;
  title: string;
  description: string;
  year: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `${client} — ${title}`,
    description,
    url: `${getSiteUrl()}${localizedPath(locale, path)}`,
    dateCreated: year,
    creator: { "@id": ORG_ID() },
    sourceOrganization: { "@id": ORG_ID() },
    about: { "@type": "Organization", name: client },
    inLanguage: locale,
    // Add the case results here once they are real (not [X] placeholders).
  };
}

export function breadcrumbLd(
  locale: AppLocale,
  items: { name: string; path: string }[],
) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${base}${localizedPath(locale, item.path)}`,
    })),
  };
}
