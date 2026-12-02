"use client";

import { useLenis } from "lenis/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/components/Link";
import { HangingTile } from "./HangingTile";

const ANSWERS = [
  { key: "experience", tone: "dt-block--blue" },
  { key: "howWeWork", tone: "dt-block--black" },
  { key: "greenFlag", tone: "dt-block--grey" },
] as const;
const TAGS = ["platforms", "ai", "media", "agencies"] as const;

/** Max horizontal drag of the card, px. */
const DRAG_MAX = 120;

/**
 * "Je digital trusties." — founders profile card.
 * Desktop Figma 3859:4719 · mobile 3859:4784. One component, styled responsively;
 * sizes inside the card scale with its width (container units, see globals.css `.dt-*`).
 *
 * Motion (all off under prefers-reduced-motion):
 * entrance once · desktop pin + scroll-through (Lenis scroll) · hover tilt ·
 * horizontal drag that always springs back · hanging P tile · green-flag underline.
 */
export function DigitalTrusties() {
  const t = useTranslations("DigitalTrusties");

  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const flagRef = useRef<HTMLParagraphElement>(null);
  const [entered, setEntered] = useState(false);

  /* ── 1. Entrance — once, when the section scrolls into view ── */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -25% 0px" },
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  /* ── 2. Desktop pin: scroll through the profile (scrubbed by Lenis scroll) ── */
  const updatePin = useCallback(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const win = windowRef.current;
    const content = contentRef.current;
    if (!section || !pin || !win || !content) return;

    // Only pinned when the CSS made the section taller than the viewport
    // (lg + motion allowed). Everywhere else this resolves to 0.
    const travel = section.offsetHeight - window.innerHeight;
    const shift = Math.max(0, content.offsetHeight - win.clientHeight);
    if (travel < 40 || shift < 1) {
      pin.style.setProperty("--dt-p", "0");
      content.style.transform = "";
      return;
    }
    const top = section.getBoundingClientRect().top;
    const p = Math.min(1, Math.max(0, -top / travel));
    pin.style.setProperty("--dt-p", p.toFixed(4));
    content.style.transform = `translate3d(0, ${(-p * shift).toFixed(1)}px, 0)`;
  }, []);

  useLenis(updatePin, [updatePin]);

  useEffect(() => {
    updatePin();
    window.addEventListener("resize", updatePin);
    // Native scroll as a fallback when Lenis is idle (reduced motion, keyboard).
    window.addEventListener("scroll", updatePin, { passive: true });
    return () => {
      window.removeEventListener("resize", updatePin);
      window.removeEventListener("scroll", updatePin);
    };
  }, [updatePin]);

  /* ── 3 + 4. Hover tilt (fine pointers) and drag with spring-back ── */
  useEffect(() => {
    const card = cardRef.current;
    const drag = dragRef.current;
    const tilt = tiltRef.current;
    if (!card || !drag || !tilt) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // Drag state + a small spring for the release.
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let x = 0;
    let v = 0;
    let raf = 0;
    let dragging = false;

    const applyDrag = () => {
      drag.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) rotate(${(x * 0.05).toFixed(3)}deg)`;
    };

    const springBack = () => {
      cancelAnimationFrame(raf);
      let last = performance.now();
      const step = (now: number) => {
        const dt = Math.min(0.032, (now - last) / 1000);
        last = now;
        // stiffness ~220, damping ~22 → back in ~0.5s, at most one small overshoot.
        const a = -220 * x - 22 * v;
        v += a * dt;
        x += v * dt;
        if (Math.abs(x) < 0.1 && Math.abs(v) < 0.5) {
          x = 0;
          v = 0;
          applyDrag();
          return;
        }
        applyDrag();
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const setTilt = (clientX: number, clientY: number) => {
      const r = card.getBoundingClientRect();
      const px = (clientX - r.left) / r.width;
      const py = (clientY - r.top) / r.height;
      tilt.style.setProperty("--dt-ry", `${((px - 0.5) * 8).toFixed(2)}deg`);
      tilt.style.setProperty("--dt-rx", `${((0.5 - py) * 8).toFixed(2)}deg`);
      card.style.setProperty("--dt-mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--dt-my", `${(py * 100).toFixed(1)}%`);
    };
    const resetTilt = () => {
      tilt.style.setProperty("--dt-rx", "0deg");
      tilt.style.setProperty("--dt-ry", "0deg");
      card.classList.remove("is-hover");
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerId = e.pointerId;
      startX = e.clientX - x;
      startY = e.clientY;
      dragging = false;
      cancelAnimationFrame(raf);
      v = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (canHover && e.pointerType === "mouse" && !dragging) {
        card.classList.add("is-hover");
        setTilt(e.clientX, e.clientY);
      }
      if (pointerId !== e.pointerId) return;
      const dx = e.clientX - startX;
      if (!dragging) {
        // Mostly-vertical movement stays a page scroll.
        if (Math.abs(dx) < 6 || Math.abs(e.clientY - startY) > Math.abs(dx)) return;
        dragging = true;
        card.setPointerCapture(e.pointerId);
        card.classList.add("is-dragging");
        resetTilt();
      }
      // Rubber band past the limit.
      const over = Math.abs(dx) - DRAG_MAX;
      x = over > 0 ? Math.sign(dx) * (DRAG_MAX + over * 0.15) : dx;
      applyDrag();
    };
    const onUp = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      pointerId = null;
      if (card.hasPointerCapture(e.pointerId)) card.releasePointerCapture(e.pointerId);
      card.classList.remove("is-dragging");
      dragging = false;
      springBack();
    };

    card.addEventListener("pointerdown", onDown);
    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerup", onUp);
    card.addEventListener("pointercancel", onUp);
    card.addEventListener("pointerleave", resetTilt);
    return () => {
      cancelAnimationFrame(raf);
      card.removeEventListener("pointerdown", onDown);
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerup", onUp);
      card.removeEventListener("pointercancel", onUp);
      card.removeEventListener("pointerleave", resetTilt);
    };
  }, []);

  /* ── 6. Green flag underline — once, when answer 3 is in view (after the entrance) ── */
  useEffect(() => {
    const flag = flagRef.current;
    if (!flag || !entered) return;
    let io: IntersectionObserver | null = null;
    const timer = window.setTimeout(() => {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            flag.classList.add("is-drawn");
            io?.disconnect();
          }
        },
        { threshold: 1 },
      );
      io.observe(flag);
    }, 1300);
    return () => {
      window.clearTimeout(timer);
      io?.disconnect();
    };
  }, [entered]);

  return (
    <section
      ref={sectionRef}
      className="dt kbpm-hi-fi relative bg-black text-white"
      data-in={entered ? "" : undefined}
    >
      <div className="dt-stage relative">
        <HangingTile active={entered} />

        <div className="dt-layout relative mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-5 pb-[72px] pt-16 md:px-10 md:pb-20 md:pt-20 lg:h-full lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:px-20 lg:py-20">
          <div className="dt-copy relative z-[11] flex max-w-[520px] flex-col items-start gap-7 lg:flex-1">
            <p className="font-mono text-[14px] uppercase leading-[normal] text-white/60">
              {t("eyebrow")}
            </p>
            <h2
              className="font-display text-white"
              style={{
                fontSize: "clamp(2.5rem, 3.9vw, 3.5rem)",
                lineHeight: 1.2,
                fontWeight: 500,
              }}
            >
              {t("headline")}
            </h2>
            <p className="text-[20px] leading-[1.3] tracking-[-0.01em] text-white">
              {t("subline")}
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center rounded-full bg-[#c9ff6e] px-7 py-[18px] text-[18px] font-medium leading-none text-[#1e1e1e] transition-opacity hover:opacity-90"
            >
              {t("cta")}
            </Link>
          </div>

          <div className="dt-card-col relative w-full md:mx-auto md:max-w-[480px] lg:mx-0 lg:mr-[55px] lg:w-[480px] lg:max-w-none lg:shrink-0">
            <div className="dt-enter">
              <div ref={pinRef} className="dt-pin">
                <div ref={dragRef} className="dt-drag">
                  <div ref={tiltRef} className="dt-tilt">
                    <article ref={cardRef} className="dt-card" aria-label={t("name")}>
                      <div ref={windowRef} className="dt-window">
                        <div ref={contentRef} className="dt-content">
                          <div className="dt-photo">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src="/highlights/studio.png"
                              alt={t("photoAlt")}
                              width={1200}
                              height={1500}
                              decoding="async"
                              draggable={false}
                            />
                            <div className="dt-photo-fade" aria-hidden />
                            <div className="dt-name">
                              <p className="dt-name-title">{t("name")}</p>
                              <p className="dt-name-sub">{t("subName")}</p>
                            </div>
                          </div>

                          {ANSWERS.map(({ key, tone }, i) => (
                            <div
                              key={key}
                              className={`dt-block ${tone}`}
                              style={{ "--i": i } as React.CSSProperties}
                            >
                              <p
                                ref={key === "greenFlag" ? flagRef : undefined}
                                className={`dt-label${key === "greenFlag" ? " dt-flag" : ""}`}
                              >
                                {t(`answers.${key}.label`)}
                              </p>
                              <p className="dt-answer">{t(`answers.${key}.answer`)}</p>
                            </div>
                          ))}

                          <ul className="dt-tags" aria-label={t("tagsAria")}>
                            {TAGS.map((tag, i) => (
                              <li
                                key={tag}
                                className="dt-tag"
                                style={{ "--i": i } as React.CSSProperties}
                              >
                                {t(`tags.${tag}`)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="dt-shine" aria-hidden />
                    </article>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
