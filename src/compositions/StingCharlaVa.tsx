import React from "react";
import { AbsoluteFill, Audio, interpolate, useCurrentFrame, useVideoConfig, Easing, staticFile } from "remotion";
import { BCCLockup } from "../components/BCCLockup";
import { TypeTag } from "../components/TypeTag";
import { ChromeBg } from "../components/ChromeBg";
import type { SlotData } from "../types";
import "../styles.css";

const ms = (n: number, fps: number) => (n / 1000) * fps;

// Hauser doesn't ship U+20BF (₿). Substitute with an orange "B" (brand bitcoin orange)
// so "Citadel ₿" reads as "Citadel B" with the B colored — matches the user's "B de Bitcoin".
const renderName = (name: string): React.ReactNode => {
  if (!name.includes("₿")) return name;
  const parts = name.split("₿");
  const nodes: React.ReactNode[] = [];
  parts.forEach((p, i) => {
    nodes.push(p);
    if (i < parts.length - 1) {
      nodes.push(
        <span key={`btc-${i}`} style={{ color: "#FF6400" }}>B</span>
      );
    }
  });
  return nodes;
};

export const StingCharlaVa: React.FC<SlotData> = (data) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const photo = staticFile(data.speakers[0].photo_path);
  const speaker = data.speakers[0];

  const easeOut = Easing.out(Easing.cubic);

  // bg scale+blur ramp 0–600ms
  const bgProgress = interpolate(frame, [ms(0, fps), ms(600, fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const bgOpacity = bgProgress;

  // duotone fade 200–700
  const duotoneOpacity = interpolate(frame, [ms(200, fps), ms(700, fps)], [0, 0.85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  // portrait y-translate+fade 300–800
  const portraitProgress = interpolate(frame, [ms(300, fps), ms(800, fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const portraitTranslateY = (1 - portraitProgress) * 80;
  const portraitOpacity = portraitProgress;

  // lower-third slide-up 500+
  const lowerProgress = interpolate(frame, [ms(500, fps), ms(1200, fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const lowerTranslateY = (1 - lowerProgress) * 280;
  const lowerOpacity = lowerProgress;

  // orange top-rule L→R wipe 700–1100
  const ruleProgress = interpolate(frame, [ms(700, fps), ms(1100, fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  // name char-mask reveal 900–1500
  const nameProgress = interpolate(frame, [ms(900, fps), ms(1500, fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  // visual outro fade-out last 1500ms
  const outroOpacity = interpolate(
    frame,
    [durationInFrames - ms(1500, fps), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // ken-burns on bg image — slow zoom 1.08 → 1.18 across full duration
  const bgKenBurns = interpolate(frame, [0, durationInFrames], [1.08, 1.18], {
    extrapolateRight: "clamp",
  });

  // subtle drift on portrait — sine wave y ±6px, period ~7s
  const portraitDrift = Math.sin((frame / fps) * (2 * Math.PI / 7)) * 6;

  // audio file (loudnorm'd to -10 LUFS) + long fade-out
  const audioFile = staticFile("audio/Prey_DJDucah_norm.mp3");

  return (
    <AbsoluteFill style={{ background: "#0A0A0A", opacity: outroOpacity }}>
      <Audio src={audioFile} startFrom={0} volume={(f) => {
        const fadeIn = interpolate(f, [0, ms(300, fps)], [0, 1], { extrapolateRight: "clamp" });
        const fadeOut = interpolate(
          f,
          [durationInFrames - ms(2500, fps), durationInFrames],
          [1, 0],
          { extrapolateLeft: "clamp" }
        );
        return Math.min(fadeIn, fadeOut);
      }} />

      <div className="sting d1-va">
        <div className="va-bg-wrap" style={{ opacity: bgOpacity }}>
          <div className="va-bg-img" style={{ backgroundImage: `url("${photo}")`, transform: `scale(${bgKenBurns})` }} />
          <div className="va-bg-duotone" style={{ opacity: duotoneOpacity }} />
          <div className="va-bg-vignette" />
        </div>
        <ChromeBg />

        <div
          className="va-portrait"
          style={{
            transform: `translate(-50%, calc(-55% + ${portraitTranslateY + portraitDrift}px))`,
            opacity: portraitOpacity,
          }}
        >
          <div className="frame" />
          <div className="photo" style={{ backgroundImage: `url("${photo}")` }} />
        </div>

        <div
          className="va-lower"
          style={{
            transform: `translateY(${lowerTranslateY}px)`,
            opacity: lowerOpacity,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              height: 4,
              background: "var(--bcc-orange)",
              width: `${ruleProgress * 100}%`,
              zIndex: 2,
            }}
          />
          <div className="inner">
            <div
              className="name"
              style={{
                clipPath: `inset(0 ${(1 - nameProgress) * 100}% 0 0)`,
              }}
            >
              {renderName(speaker.name)}
            </div>
            <div className="row2" style={{ opacity: nameProgress }}>
              <span className="title" style={{ borderLeft: "none", paddingLeft: 0 }}>{data.talk_title}</span>
            </div>
          </div>
        </div>

        <BCCLockup />
        <TypeTag>CHARLA</TypeTag>
      </div>
    </AbsoluteFill>
  );
};
