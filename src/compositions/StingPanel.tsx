import React from "react";
import { AbsoluteFill, Audio, interpolate, useCurrentFrame, useVideoConfig, Easing, staticFile } from "remotion";
import { BCCLockup } from "../components/BCCLockup";
import { TypeTag } from "../components/TypeTag";
import { ChromeBg } from "../components/ChromeBg";
import { PanelCard } from "../components/PanelCard";
import type { SlotData } from "../types";
import "../styles.css";

const ms = (n: number, fps: number) => (n / 1000) * fps;

export const StingPanel: React.FC<SlotData> = (data) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const count = data.speakers.length;
  const easeOut = Easing.out(Easing.cubic);

  const titleAllInFrame = ms(80 * count + 700, fps);
  const titleProgress = interpolate(
    frame,
    [titleAllInFrame, titleAllInFrame + ms(800, fps)],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut }
  );

  const outroOpacity = interpolate(
    frame,
    [durationInFrames - ms(1500, fps), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const audioFile = staticFile("audio/Prey_DJDucah_norm.mp3");

  // slow zoom on the whole grid 1.0 → 1.04 across duration
  const gridZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.04], {
    extrapolateRight: "clamp",
  });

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

      <div className="sting d2-panel">
        <ChromeBg />
        <BCCLockup />
        <TypeTag>PANEL</TypeTag>

        <div
          className="panel-title-block"
          style={{ opacity: titleProgress, transform: `translateX(${(1 - titleProgress) * -40}px)` }}
        >
          <div className="ttag">PANEL · {count}P</div>
          <div className="ttitle">{data.talk_title}</div>
        </div>

        <div className={`panel-grid n${count}`} style={{ transform: `scale(${gridZoom})`, transformOrigin: "center center" }}>
          {data.speakers.map((s, i) => {
            const cardIn = interpolate(
              frame,
              [ms(80 * i, fps), ms(80 * i + 700, fps)],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut }
            );
            const cardTranslateY = (1 - cardIn) * 120;
            return (
              <PanelCard
                key={i}
                s={s}
                style={{
                  transform: `translateY(${cardTranslateY}px)`,
                  opacity: cardIn,
                }}
              />
            );
          })}
        </div>

      </div>
    </AbsoluteFill>
  );
};
