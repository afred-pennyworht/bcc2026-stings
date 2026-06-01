import React from "react";
import { AbsoluteFill, Audio, interpolate, useCurrentFrame, useVideoConfig, Easing, staticFile } from "remotion";
import { BCCLockup } from "../components/BCCLockup";
import { TypeTag } from "../components/TypeTag";
import { ChromeBg } from "../components/ChromeBg";
import type { SlotData } from "../types";
import "../styles.css";

const ms = (n: number, fps: number) => (n / 1000) * fps;

export const StingKeynote: React.FC<SlotData> = (data) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const speaker = data.speakers[0];
  const photo = staticFile(speaker.photo_path);
  const easeOut = Easing.out(Easing.cubic);

  // bg radial fade-in 0–800ms
  const bgOpacity = interpolate(frame, [0, ms(800, fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  // rule lines wipe outward 800–1400ms
  const ruleWipe = interpolate(frame, [ms(800, fps), ms(1400, fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  // photo enters from x-80px duotoned (500–3000ms entrance, then duotone clears 3000–5000ms)
  const photoEntrance = interpolate(frame, [ms(500, fps), ms(3000, fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const photoTranslateX = (1 - photoEntrance) * -80;
  const photoOpacity = interpolate(photoEntrance, [0, 1], [0.35, 1]);
  const duotoneFade = interpolate(frame, [ms(3000, fps), ms(5000, fps)], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // text reveals 5000–7500ms
  const textProgress = interpolate(frame, [ms(5000, fps), ms(7500, fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  // visual outro fade last 1500ms
  const outroOpacity = interpolate(
    frame,
    [durationInFrames - ms(1500, fps), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // ken-burns on photo across full duration (after entry)
  const kenBurns = interpolate(frame, [0, durationInFrames], [1.0, 1.06], {
    extrapolateRight: "clamp",
  });

  // slow drift sine on photo y, period ~9s
  const photoDrift = Math.sin((frame / fps) * (2 * Math.PI / 9)) * 4;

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

      <div className="sting d3-keynote">
        <div className="kn-bg" style={{ opacity: bgOpacity }} />
        <ChromeBg />

        <BCCLockup />
        <TypeTag>KEYNOTE</TypeTag>

        <div className="kn-rule top" style={{ transform: `scaleX(${ruleWipe})`, transformOrigin: "left center" }} />
        <div className="kn-rule bottom" style={{ transform: `scaleX(${ruleWipe})`, transformOrigin: "right center" }} />

        <div className="kn-layout">
          <div
            className="kn-photo"
            style={{
              backgroundImage: `url("${photo}")`,
              transform: `translateX(${photoTranslateX}px) translateY(${photoDrift}px) scale(${kenBurns})`,
              opacity: photoOpacity,
            }}
          >
            <div className="pframe" />
            <div className="pframe2" />
            <div className="duotone-overlay" style={{ opacity: duotoneFade }} />
          </div>
          <div className="kn-text" style={{ opacity: textProgress }}>
            <div className="kicker">KEYNOTE</div>
            <div
              className="name"
              style={{ clipPath: `inset(0 ${(1 - textProgress) * 100}% 0 0)` }}
            >
              {speaker.name}
            </div>
            <div className="title">{data.talk_title}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
