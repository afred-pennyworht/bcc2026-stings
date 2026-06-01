import React from "react";
import { interpolate, useCurrentFrame, Easing, staticFile } from "remotion";

// Canonical sponsor assets sourced from BCC 2026 GDrive Sponsors/SVG/<sponsor>/.
// Display matches bcc8333.xyz: light (white) cards, no tier categorization,
// horizontal logo variants where available. Bitronics gets a hero tile
// per the user's earlier brief ("destacar Bitronics, quizás más grande").
type Sponsor = {
  slug: string;
  file: string;
  // Some SVGs are designed for dark backgrounds (white-on-transparent).
  // Wrap those in a dark tile instead of the default white card.
  darkBg?: boolean;
  // Bitronics letras SVG ships with stroke="none" and uses gradients; renders
  // OK on white. If a logo comes out invisible we add invert via this flag.
  invert?: boolean;
};

const HERO: Sponsor = { slug: "bitronics", file: "sponsors/bitronics_white.svg", darkBg: true };

const TIER_OTHER: Sponsor[] = [
  { slug: "bitbox", file: "sponsors/bitbox_wordmark.svg" },
  { slug: "firefish", file: "sponsors/firefish_dark_bg.svg", darkBg: true },
  { slug: "foundation", file: "sponsors/foundation_light_horizontal.svg" },
  { slug: "freedomia", file: "sponsors/freedomia_logo.svg" },
  { slug: "hash2wear", file: "sponsors/hash2wear_svg.svg" },
  { slug: "natio21", file: "sponsors/natio21.jpg" },
  { slug: "rewind", file: "sponsors/rewindbitcoin_white_horizontal.svg", darkBg: true },
  { slug: "silkpad", file: "sponsors/silkpad.jpg" },
  { slug: "soy_tierra_fertil", file: "sponsors/soy_tierra_fertil_svg.svg" },
  { slug: "vexl", file: "sponsors/vexl.svg", darkBg: true },
];

type Props = {
  startFrame: number;
  durationFrames: number;
};

const Tile: React.FC<{ s: Sponsor; w: number; h: number; padding?: number }> = ({
  s,
  w,
  h,
  padding = 16,
}) => (
  <div
    style={{
      width: w,
      height: h,
      background: s.darkBg ? "#0F0F12" : "#FFFFFF",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding,
      borderRadius: 6,
      border: s.darkBg ? "1px solid rgba(255,255,255,0.10)" : "none",
      boxShadow: s.darkBg ? "none" : "0 0 0 1px rgba(255,255,255,0.06)",
    }}
  >
    <img
      src={staticFile(s.file)}
      alt={s.slug}
      style={{
        maxWidth: "100%",
        maxHeight: "100%",
        objectFit: "contain",
        filter: s.invert ? "invert(1)" : "none",
      }}
    />
  </div>
);

export const SponsorsBlock: React.FC<Props> = ({ startFrame, durationFrames }) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  const fps = 24;
  const easeOut = Easing.out(Easing.cubic);

  const blockIn = interpolate(local, [0, 0.6 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blockOut = interpolate(
    local,
    [durationFrames - 0.8 * fps, durationFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const blockOpacity = Math.min(blockIn, blockOut);

  const bitronicsProgress = interpolate(local, [0, 0.7 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  const kickerProgress = interpolate(local, [0.5 * fps, 1.0 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  const OTHER_BASE = 1.2 * fps;
  const OTHER_STAGGER = 0.18 * fps;
  const OTHER_ENTRY = 0.5 * fps;

  return (
    <div
      style={{
        position: "absolute",
        inset: "180px 64px 180px 64px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 48,
        opacity: blockOpacity,
        zIndex: 10,
      }}
    >
      {/* Hero tier */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <div
          style={{
            fontFamily: '"Hauser Condensed Bold", "Hauser Bold", sans-serif',
            fontSize: 24,
            letterSpacing: "0.32em",
            color: "#FF6400",
            opacity: kickerProgress,
          }}
        >
          <span style={{ color: "#FFFFFF" }}>// </span>HEADLINE SPONSOR
        </div>
        <div
          style={{
            opacity: bitronicsProgress,
            transform: `scale(${0.88 + bitronicsProgress * 0.12})`,
          }}
        >
          <Tile s={HERO} w={560} h={180} padding={28} />
        </div>
      </div>

      {/* Other tier kicker */}
      <div
        style={{
          fontFamily: '"Hauser Condensed Bold", "Hauser Bold", sans-serif',
          fontSize: 18,
          letterSpacing: "0.32em",
          color: "#FF6400",
          opacity: kickerProgress,
        }}
      >
        <span style={{ color: "#FFFFFF" }}>// </span>WITH THE SUPPORT OF
      </div>

      {/* 5 cols × 2 rows wide tiles */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 280px)",
          gridTemplateRows: "repeat(2, 110px)",
          gap: "28px 24px",
        }}
      >
        {TIER_OTHER.map((s, i) => {
          const t0 = OTHER_BASE + i * OTHER_STAGGER;
          const p = interpolate(local, [t0, t0 + OTHER_ENTRY], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: easeOut,
          });
          return (
            <div
              key={s.slug}
              style={{
                opacity: p,
                transform: `translateY(${(1 - p) * 16}px) scale(${0.92 + p * 0.08})`,
              }}
            >
              <Tile s={s} w={280} h={110} padding={14} />
            </div>
          );
        })}
      </div>
    </div>
  );
};
