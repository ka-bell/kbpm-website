"use client";

import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/components/Link";
import { Reveal } from "./Reveal";
import { SectionEyebrow } from "./SectionEyebrow";
import { Tag } from "./Tag";
import { serviceOfferings, type ServiceSlug } from "./service-offerings";
import { serviceListsByPhase } from "./service-lists";
import { getServiceDetailByPlainName } from "./service-details";

const CARD_STYLE: Record<
  ServiceSlug,
  {
    card: string;
    title: string;
    graphicSrc: string;
  }
> = {
  validate: {
    card: "bg-[#006ff7]",
    title: "text-white",
    graphicSrc: "/services/validate-graphic.png",
  },
  build: {
    card: "bg-white",
    title: "text-[#1e1e1e]",
    graphicSrc: "/services/build-graphic.png",
  },
  evolve: {
    card: "bg-[#c7b0fe]",
    title: "text-[#1e1e1e]",
    graphicSrc: "/services/evolve-graphic.png",
  },
  support: {
    card: "bg-[#1e1e1e]",
    title: "text-white",
    graphicSrc: "/services/support-graphic.png",
  },
};

const PHASE_CASE: Record<
  ServiceSlug,
  { slug: string; image: string }
> = {
  validate: {
    slug: "mix-interiors",
    image: "/work/mix-interiors/stack-a.jpg",
  },
  build: {
    slug: "staatsloterij",
    image: "/work/staatsloterij/hero.jpg",
  },
  evolve: {
    slug: "hopplay",
    image: "/work/hopplay/closing.jpg",
  },
  support: {
    slug: "spilnews",
    image: "/work/spilnews/hero.jpg",
  },
};

/**
 * Homepage phase cards — Figma 3838:4666 (option H3).
 * One component for all breakpoints.
 */
export function ServicePaths() {
  const t = useTranslations("ServicePaths");

  return (
    <section className="kbpm-hi-fi bg-[#f5f5f5] pb-10 pt-10 md:pb-12 md:pt-20 lg:pb-16 lg:pt-[80px]">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10 lg:px-20">
        <Reveal>
          <div className="flex max-w-[720px] flex-col gap-4 md:gap-8">
            <SectionEyebrow label={t("eyebrow")} mark={4} />
            <h2
              className="font-display text-[#1e1e1e]"
              style={{
                fontSize: "clamp(2.5rem, 4vw, 3.5rem)",
                lineHeight: 1.2,
                letterSpacing: "-0.02em",
                fontWeight: 500,
              }}
            >
              {t("headline")}
            </h2>
            <p className="max-w-[40rem] text-[16px] leading-[1.3] tracking-[-0.01em] text-[#666] md:text-[20px]">
              {t("body")}
            </p>
          </div>
        </Reveal>
      </div>

      <div className="mx-auto mt-6 w-full max-w-[1440px] px-5 pb-0 sm:mt-16 md:mt-12 md:px-10 lg:mt-[4.5rem] lg:px-20">
          <div className="services-stack">
            {serviceOfferings.map((group, index) => {
              const style = CARD_STYLE[group.slug];
              const phaseCase = PHASE_CASE[group.slug];
              const tags = serviceListsByPhase[group.slug].widget;
              const caseTag = t(`cards.${group.slug}.caseTag`);

              return (
                <article
                  key={group.slug}
                  className={`services-stack__card relative grid grid-cols-1 gap-5 p-5 sm:gap-6 sm:p-6 md:gap-8 md:p-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:grid-rows-[auto_1fr] lg:items-stretch lg:gap-x-12 lg:gap-y-10 lg:p-10 xl:gap-x-14 xl:p-14 ${style.card}`}
                  style={
                    {
                      zIndex: index + 1,
                      ["--stack-i"]: index,
                    } as CSSProperties
                  }
                >
                  {/* Header: icon, title, situation, arrow */}
                  <div className="flex items-start justify-between gap-4 lg:col-start-1 lg:row-start-1">
                    <div className="flex min-w-0 flex-col gap-3 md:gap-4">
                      <img
                        src={style.graphicSrc}
                        alt=""
                        width={28}
                        height={28}
                        decoding="async"
                        className="size-7 shrink-0 object-cover"
                        aria-hidden
                      />
                      <h3
                        className={`font-display ${style.title}`}
                        style={{
                          fontSize: "clamp(2.5rem, 4.5vw, 4rem)",
                          lineHeight: 1.2,
                          letterSpacing: "-0.02em",
                          fontWeight: 500,
                        }}
                      >
                        {group.name}
                      </h3>
                      <p
                        className={`max-w-[37.5rem] font-medium leading-[1.2] tracking-[-0.02em] ${style.title}`}
                        style={{
                          fontSize: "clamp(1.375rem, 2.2vw, 1.75rem)",
                        }}
                      >
                        {t(`cards.${group.slug}.situation`)}
                      </p>
                    </div>

                    <Link
                      to="/services/$slug"
                      params={{ slug: group.slug }}
                      className="inline-flex size-14 shrink-0 items-center justify-center rounded-full border border-[#d9d9d9] bg-white p-4 transition-opacity hover:opacity-80"
                      aria-label={t("viewPhase", { phase: group.name })}
                    >
                      <img
                        src="/hero/arrow-outward-dark.svg"
                        alt=""
                        width={20}
                        height={20}
                        className="size-5"
                      />
                    </Link>
                  </div>

                  {/* Case image — mobile after header; desktop right column */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[16px] md:aspect-square md:max-w-[320px] md:justify-self-center md:rounded-[20px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:aspect-auto lg:h-full lg:min-h-[20rem] lg:max-w-none lg:justify-self-stretch">
                    <img
                      src={phaseCase.image}
                      alt={t(`cards.${group.slug}.caseAlt`)}
                      width={384}
                      height={384}
                      decoding="async"
                      className="absolute inset-0 size-full object-cover"
                    />
                    <Link
                      to="/work/$slug"
                      params={{ slug: phaseCase.slug }}
                      className="absolute bottom-4 left-4 z-10 max-w-[calc(100%-2rem)] transition-opacity hover:opacity-90"
                      aria-label={t(`cards.${group.slug}.caseAria`)}
                    >
                      <Tag
                        variant="frost"
                        className="px-2.5 py-[5px] backdrop-blur-[50px]"
                      >
                        {caseTag}
                        <span aria-hidden className="ml-1">
                          →
                        </span>
                      </Tag>
                    </Link>
                  </div>

                  {/* Tags — mobile after image; desktop under header */}
                  <div className="flex flex-col gap-3 lg:col-start-1 lg:row-start-2 lg:self-end">
                    <p
                      className={`font-mono text-[12px] uppercase leading-[1.2] tracking-[0.04em] opacity-70 ${style.title}`}
                    >
                      {t("forExample")}
                    </p>
                    <ul className="flex flex-wrap content-start gap-2">
                      {tags.map((name) => {
                        const offer = getServiceDetailByPlainName(name);
                        const chip = (
                          <span className="inline-flex min-h-8 items-center bg-[#c9ff6e] px-3 py-1.5 text-[14px] leading-[1.3] tracking-[-0.02em] text-[#1e1e1e] md:px-5">
                            {name}
                          </span>
                        );
                        return (
                          <li key={name}>
                            {offer ? (
                              <Link
                                to="/services/offer/$slug"
                                params={{ slug: offer.slug }}
                                className="transition-opacity hover:opacity-80"
                              >
                                {chip}
                              </Link>
                            ) : (
                              <Link
                                to="/services/$slug"
                                params={{ slug: group.slug }}
                                className="transition-opacity hover:opacity-80"
                              >
                                {chip}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
      </div>
    </section>
  );
}
