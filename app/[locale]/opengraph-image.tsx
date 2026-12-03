import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "KB+PM — digital product studio, Amsterdam";

const COPY = {
  en: {
    line1: "Technology should work for people.",
    line2: "We make sure it does.",
    foot: "Digital product studio · Amsterdam",
  },
  nl: {
    line1: "Technologie moet voor mensen werken.",
    line2: "Wij zorgen dat het dat doet.",
    foot: "Digitale productstudio · Amsterdam",
  },
} as const;

/** Default share image per locale (pages without their own image). */
export default async function OgImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const copy = COPY[locale === "nl" ? "nl" : "en"];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#1e1e1e",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>kb·pm</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 64, lineHeight: 1.15, letterSpacing: -2 }}>
          <span>{copy.line1}</span>
          <span style={{ color: "#c9ff6e" }}>{copy.line2}</span>
        </div>
        <div style={{ fontSize: 28, opacity: 0.7 }}>{copy.foot}</div>
      </div>
    ),
    size,
  );
}
