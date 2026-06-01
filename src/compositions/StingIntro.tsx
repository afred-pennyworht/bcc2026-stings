import React from "react";
import { AbsoluteFill, Audio, interpolate, useCurrentFrame, useVideoConfig, Easing, staticFile } from "remotion";
import { BCCLockup } from "../components/BCCLockup";
import { TypeTag } from "../components/TypeTag";
import { ChromeBg } from "../components/ChromeBg";
import { SevenSegDisplay } from "../components/SevenSegDigit";
import { SpeakersMatrix } from "../components/SpeakersMatrix";
import { SponsorsBlock } from "../components/SponsorsBlock";
import "../styles.css";

const FPS = 24;

// Phase boundaries (frames)
const COUNTDOWN_END = 16.5 * FPS; // 396
const WELCOME_END = COUNTDOWN_END + 4.5 * FPS; // 504
const SPEAKERS_END = WELCOME_END + 12 * FPS; // 792
const SPONSORS_END = SPEAKERS_END + 8 * FPS; // 984
const HERO_END = SPONSORS_END + 5 * FPS; // 1104

export const TOTAL_FRAMES = HERO_END; // 1104 = 46s

const PURPLE = "#4900F2";
const ORANGE = "#FF6400";
const ms = (n: number) => (n / 1000) * FPS;

export const StingIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const easeOut = Easing.out(Easing.cubic);

  // --- Phase 1: Countdown (0 → 396) ---
  // Numbers 10, 09, 08, ..., 00 each held 1.5s = 36 frames.
  const COUNTDOWN_TICK = 1.5 * FPS; // 36 frames
  const tickIndex = Math.min(Math.floor(frame / COUNTDOWN_TICK), 10);
  const currentNumber = 10 - tickIndex; // 10, 9, ..., 0
  const inCountdown = frame < COUNTDOWN_END;
  const padded = String(currentNumber).padStart(2, "0");
  // Subtle digit entry: pop scale within first 4 frames of each tick.
  const intraTick = frame % COUNTDOWN_TICK;
  const digitScale = interpolate(intraTick, [0, 4], [1.08, 1], {
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  // Black flash at end of countdown (frame 395-396).
  const blackFlash = frame >= COUNTDOWN_END - 1 && frame < COUNTDOWN_END ? 1 : 0;

  // --- Phase 2: Welcome trilingüe (396 → 504) ---
  const inWelcome = frame >= COUNTDOWN_END && frame < WELCOME_END;
  const welcomeFrame = frame - COUNTDOWN_END;
  // CA first, then ES, then EN
  const caProgress = interpolate(welcomeFrame, [0, ms(500)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut,
  });
  const esProgress = interpolate(welcomeFrame, [ms(400), ms(900)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut,
  });
  const enProgress = interpolate(welcomeFrame, [ms(800), ms(1300)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut,
  });
  const welcomeOut = interpolate(
    welcomeFrame,
    [4.5 * FPS - 12, 4.5 * FPS],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // --- Phase 3: Speakers matrix (504 → 720) ---
  const inSpeakers = frame >= WELCOME_END && frame < SPEAKERS_END;

  // --- Phase 4: Sponsors (720 → 888) ---
  const inSponsors = frame >= SPEAKERS_END && frame < SPONSORS_END;

  // --- Phase 5: Hero finale (888 → 1008) ---
  const inHero = frame >= SPONSORS_END;
  const heroFrame = frame - SPONSORS_END;
  const lockupFade = interpolate(heroFrame, [0, ms(800)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut,
  });
  const heroTextProgress = interpolate(heroFrame, [ms(600), ms(1400)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut,
  });
  const heroSubProgress = interpolate(heroFrame, [ms(1200), ms(1800)], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut,
  });

  // Visual outro fade last 800ms.
  const outroOpacity = interpolate(
    frame,
    [durationInFrames - ms(800), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Phase-specific kicker tag in top-right
  let phaseTag = "INTRO";
  if (inSpeakers) phaseTag = "SPEAKERS";
  else if (inSponsors) phaseTag = "PARTNERS";
  else if (inHero) phaseTag = "BCC 2026";

  const beepsAudio = staticFile("audio/countdown_beeps.mp3");
  const musicAudio = staticFile("audio/Prey_DJDucah_norm.mp3");

  return (
    <AbsoluteFill style={{ background: "#0A0A0A", opacity: outroOpacity }}>
      {/* Countdown beeps audio (only during phase 1) */}
      <Audio src={beepsAudio} startFrom={0} endAt={Math.floor(COUNTDOWN_END)} />

      {/* Music kicks in at end of countdown, plays until end */}
      <Audio
        src={musicAudio}
        startFrom={0}
        volume={(f) => {
          const localF = f - COUNTDOWN_END;
          if (localF < 0) return 0;
          const fadeIn = interpolate(localF, [0, ms(400)], [0, 1], { extrapolateRight: "clamp" });
          const fadeOut = interpolate(
            f,
            [durationInFrames - ms(1500), durationInFrames],
            [1, 0],
            { extrapolateLeft: "clamp" }
          );
          return Math.min(fadeIn, fadeOut);
        }}
      />

      <div className="sting d3-keynote">
        <div className="kn-bg" />
        <ChromeBg />
        <BCCLockup />
        <TypeTag>{phaseTag}</TypeTag>

        {/* PHASE 1: Countdown with 7-seg display */}
        {inCountdown && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            <div style={{ transform: `scale(${digitScale})` }}>
              <SevenSegDisplay value={padded} height={420} gap={56} />
            </div>
          </div>
        )}

        {blackFlash > 0 && (
          <div style={{ position: "absolute", inset: 0, background: "#000", zIndex: 50 }} />
        )}

        {/* PHASE 2: Welcome trilingüe (CA → ES → EN) */}
        {inWelcome && (
          <div
            style={{
              position: "absolute",
              inset: "240px 64px 240px 64px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 28,
              zIndex: 10,
              opacity: welcomeOut,
            }}
          >
            <div
              style={{
                fontFamily: '"Hauser Bold", sans-serif',
                fontSize: 180,
                lineHeight: 0.95,
                letterSpacing: "-0.02em",
                color: "#FFFFFF",
                textAlign: "center",
                textTransform: "uppercase",
                opacity: caProgress,
                transform: `translateY(${(1 - caProgress) * 30}px)`,
              }}
            >
              BENVINGUTS
            </div>
            <div
              style={{
                fontFamily: '"Hauser Bold", sans-serif',
                fontSize: 180,
                lineHeight: 0.95,
                letterSpacing: "-0.02em",
                color: "#FFFFFF",
                textAlign: "center",
                textTransform: "uppercase",
                opacity: esProgress,
                transform: `translateY(${(1 - esProgress) * 30}px)`,
              }}
            >
              BIENVENIDOS
            </div>
            <div
              style={{
                fontFamily: '"Hauser Bold", sans-serif',
                fontSize: 180,
                lineHeight: 0.95,
                letterSpacing: "-0.02em",
                color: "#FFFFFF",
                textAlign: "center",
                textTransform: "uppercase",
                opacity: enProgress,
                transform: `translateY(${(1 - enProgress) * 30}px)`,
              }}
            >
              WELCOME
            </div>
          </div>
        )}

        {/* PHASE 3: Speakers matrix */}
        {inSpeakers && (
          <SpeakersMatrix
            startFrame={WELCOME_END}
            durationFrames={SPEAKERS_END - WELCOME_END}
          />
        )}

        {/* PHASE 4: Sponsors */}
        {inSponsors && (
          <SponsorsBlock
            startFrame={SPEAKERS_END}
            durationFrames={SPONSORS_END - SPEAKERS_END}
          />
        )}

        {/* PHASE 5: Hero lockup (HoldingStandby-style) */}
        {inHero && (
          <div
            style={{
              position: "absolute",
              inset: "240px 64px 280px 64px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 40,
              zIndex: 10,
            }}
          >
            <svg
              viewBox="0 0 175 145"
              xmlns="http://www.w3.org/2000/svg"
              aria-label="BCC mark"
              style={{ width: 460, height: "auto", opacity: lockupFade }}
            >
              <path
                d="M70.4 102.4L52 113.9V45.6L70.4 57.1L70.4 69.1L85.5 76.1L85.2 45.6L51.5 24.4C51.5 24.4 23 39.5 18.2 42.1V119.4C23 122 51.5 137.2 51.5 137.2L85.2 116L85.5 85.5L70.4 92.5L70.4 102.4Z"
                fill={PURPLE}
              />
              <path
                d="M110.7 102.4L129.2 113.9V45.6L110.7 57.1L110.7 69.1L95.6 76.1L95.9 45.6L129.6 24.4C129.6 24.4 158.2 39.5 162.9 42.1V119.4C158.2 122 129.6 137.2 129.6 137.2L95.9 116L95.6 85.5L110.7 92.5L110.7 102.4Z"
                fill={ORANGE}
              />
            </svg>
            <div
              style={{
                fontFamily: '"Hauser Bold", sans-serif',
                fontSize: 260,
                lineHeight: 0.85,
                letterSpacing: "-0.03em",
                color: "#FFFFFF",
                textAlign: "center",
                textTransform: "uppercase",
                opacity: heroTextProgress,
                clipPath: `inset(0 ${(1 - heroTextProgress) * 100}% 0 0)`,
              }}
            >
              BCC 2026
            </div>
            <div
              style={{
                fontFamily: '"Hauser Condensed Bold", "Hauser Bold", sans-serif',
                fontSize: 32,
                letterSpacing: "0.18em",
                color: ORANGE,
                textAlign: "center",
                textTransform: "uppercase",
                paddingLeft: 24,
                borderLeft: `4px solid ${PURPLE}`,
                opacity: heroSubProgress,
              }}
            >
              Barcelona Cyphers Conference
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
