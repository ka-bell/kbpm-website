"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { HeroTiles } from "./HeroTiles";
import { SectionEyebrow } from "./SectionEyebrow";

const TYPE_MS = 48;
const DELETE_MS = 28;
const HOLD_MS = 2200;
const GAP_MS = 380;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function useTypewriter(phrases: readonly string[]) {
  const reducedMotion = usePrefersReducedMotion();
  const [text, setText] = useState(phrases[0]);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [mode, setMode] = useState<"typing" | "holding" | "deleting" | "gap">(
    "holding",
  );

  // Language switch: start over on the new first phrase instead of
  // typing on from a phrase in the old language.
  const [prevPhrases, setPrevPhrases] = useState(phrases);
  if (prevPhrases !== phrases) {
    setPrevPhrases(phrases);
    setText(phrases[0]);
    setPhraseIndex(0);
    setMode("holding");
  }

  useEffect(() => {
    // A single phrase just stays put (caret keeps blinking).
    if (reducedMotion || phrases.length === 1) {
      setText(phrases[0]);
      return;
    }

    const phrase = phrases[phraseIndex];
    let timer: number;

    if (mode === "holding") {
      timer = window.setTimeout(() => setMode("deleting"), HOLD_MS);
    } else if (mode === "deleting") {
      if (text.length === 0) {
        setPhraseIndex((i) => (i + 1) % phrases.length);
        setMode("gap");
        return;
      }
      timer = window.setTimeout(() => setText(text.slice(0, -1)), DELETE_MS);
    } else if (mode === "gap") {
      timer = window.setTimeout(() => setMode("typing"), GAP_MS);
    } else if (text === phrase) {
      setMode("holding");
    } else {
      timer = window.setTimeout(
        () => setText(phrase.slice(0, text.length + 1)),
        TYPE_MS,
      );
    }

    return () => window.clearTimeout(timer);
  }, [mode, text, phraseIndex, phrases, reducedMotion]);

  return text;
}

/**
 * Hero — same headline on every screen size (mobile adds a small eyebrow);
 * sm+ keeps the typewriter + tile grid.
 */
export function Hero() {
  const t = useTranslations("Hero");
  const phrases = useMemo(() => [t("phrase1")] as const, [t]);
  const line = useTypewriter(phrases);

  return (
    <section className="kbpm-hi-fi w-full bg-white px-5 pt-2 pb-2 sm:px-6 sm:pt-3 sm:pb-0 lg:px-8 lg:pt-4">
      {/* Mobile: one viewport minus chrome spacer (68px) + section pad (8px×2) */}
      <div className="relative flex w-full min-h-[calc(100dvh-68px-1rem)] flex-col justify-between overflow-hidden rounded-[24px] bg-[#1e1e1e] p-6 pb-6 pt-10 sm:min-h-[40rem] sm:px-8 sm:pb-10 sm:pt-12 lg:min-h-[min(90vh,56.25rem)] lg:px-[clamp(2.5rem,5vw,5rem)] lg:pb-20 lg:pt-16">
        <div className="relative z-10 flex flex-col gap-6 sm:block">
          {/* Mobile eyebrow; desktop keeps the headline on its own */}
          <div className="sm:hidden">
            <SectionEyebrow label={t("eyebrow")} ink="light" />
          </div>

          {/* One H1 for every screen size; the typewriter runs from sm+ */}
          <h1 className="font-display w-full text-[2.25rem] font-medium leading-[1.15] tracking-[-0.02em] text-white sm:py-14 sm:text-[clamp(1.75rem,4.8vw,3rem)] lg:py-4 lg:text-[clamp(2.5rem,5vw,4.25rem)]">
            <span className="block sm:whitespace-nowrap">{t("desktopLine1")}</span>{" "}
            <span className="block sm:whitespace-nowrap">
              {line}
              <span
                className="kbpm-hero-caret ml-[0.12em] inline-block h-[0.85em] w-[2px] translate-y-[0.08em] bg-white align-baseline"
                aria-hidden
              />
            </span>
          </h1>
        </div>

        <HeroTiles />
      </div>
    </section>
  );
}
