"use client";

import { useLenis } from "lenis/react";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

/** Figma 10629:31532 — Overview / Problem / Approach / Result + back-to-top */
const SECTIONS = [
  { id: "overview", label: "navOverview" },
  { id: "problem", label: "navProblem" },
  { id: "build", label: "navApproach" },
  { id: "results", label: "navResult" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

/**
 * Floating case controller — dark pill, blue active chip, back-to-top.
 * Desktop Figma 10629:31532 (641×90); mobile scales the same layout.
 */
export function CaseStudyNav() {
  const t = useTranslations("Work");
  const lenis = useLenis();
  const [active, setActive] = useState<SectionId>(SECTIONS[0].id);

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (els.length === 0) return;

    const sync = () => {
      const marker = window.innerHeight * 0.35;
      let current: SectionId = SECTIONS[0].id;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= marker) {
          current = el.id as SectionId;
        }
      }
      setActive(current);
    };

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  const goTo = (id: SectionId) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) {
      lenis.scrollTo(el, { offset: -24 });
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const goTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="kbpm-hi-fi pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-3 sm:px-6 sm:pb-5 lg:pb-6">
      {/* Figma 3674:4564 — hugs its buttons: 30/20 padding, 15 gap, 50px buttons */}
      <nav
        aria-label={t("navSections")}
        className="pointer-events-auto flex h-[56px] max-w-full items-center gap-1 rounded-full bg-black/25 px-1.5 backdrop-blur-[5px] sm:h-[72px] sm:gap-2 sm:px-4 lg:h-[90px] lg:gap-[15px] lg:px-[30px]"
      >
        <ul className="flex min-w-0 items-center gap-0.5 overflow-x-auto sm:gap-1 lg:gap-[15px]">
          {SECTIONS.map((section) => {
            const isActive = section.id === active;
            return (
              <li key={section.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => goTo(section.id)}
                  aria-current={isActive ? "true" : undefined}
                  className={`flex h-9 items-center whitespace-nowrap rounded-full px-2.5 font-mono text-[10px] uppercase leading-[1.1] tracking-[0.03em] text-white transition-colors sm:h-11 sm:px-4 sm:text-[12px] lg:h-[50px] lg:px-6 lg:text-[14px] ${
                    isActive ? "bg-[#006ff7]" : "hover:opacity-75"
                  }`}
                >
                  {t(section.label)}
                </button>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={goTop}
          aria-label={t("navTop")}
          className="flex h-9 w-12 shrink-0 items-center justify-center rounded-full border-[0.5px] border-[#eee] bg-white transition-opacity hover:opacity-85 sm:h-11 sm:w-[60px] lg:h-[50px] lg:w-[72px]"
        >
          <img
            src="/hero/arrow-upward-alt.svg"
            alt=""
            width={24}
            height={24}
            className="size-5 lg:size-6"
          />
        </button>
      </nav>
    </div>
  );
}
