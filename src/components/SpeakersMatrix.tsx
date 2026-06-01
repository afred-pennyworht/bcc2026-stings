import React from "react";
import { interpolate, useCurrentFrame, Easing, staticFile } from "remotion";

export type SpeakerCell = { name: string; photo: string };

export const DEFAULT_SPEAKERS: SpeakerCell[] = [
  { name: "Efrat Fenigson", photo: "speakers/Efrat_Fenigson.jpg" },
  { name: "Counterweight", photo: "speakers/Counterweight.jpg" },
  { name: "Kilian Rausch", photo: "speakers/Kilian_Rausch.jpg" },
  { name: "Marcellus", photo: "speakers/Marcellus.jpg" },
  { name: "Losku", photo: "speakers/Losku.jpg" },
  { name: "Landabaso", photo: "speakers/Landabaso.png" },
  { name: "Riccardo Biffi", photo: "speakers/Riccardo_Biffi.jpg" },
  { name: "Citadel ₿", photo: "speakers/Citadel_B.svg" },
  { name: "Dr Khushboo Kullar", photo: "speakers/Khushboo_Kullar.jpg" },
  { name: "Alberto Mera", photo: "speakers/Alberto_Mera.jpg" },
  { name: "Bitmaker", photo: "speakers/Bitmaker.jpg" },
  { name: "Buttercup Roberts", photo: "speakers/Buttercup_Roberts.jpeg" },
  { name: "Arkad", photo: "speakers/Arkad.jpg" },
  { name: "Chavo", photo: "speakers/Chavo.jpg" },
  { name: "Pakovm", photo: "speakers/Pakovm.jpg" },
  { name: "Max Hillebrand", photo: "speakers/Max_Hillebrand.jpg" },
  { name: "CSH", photo: "speakers/CSH.jpg" },
  { name: "Oz", photo: "speakers/Oz.jpg" },
  { name: "Lunaticoin", photo: "speakers/Lunaticoin.jpg" },
  { name: "Entropy", photo: "speakers/Entropy.jpg" },
  { name: "General Kenobi", photo: "speakers/General_Kenobi.jpg" },
  { name: "Karliatto", photo: "speakers/Karliatto.png" },
  { name: "Jacksper", photo: "speakers/Jacksper.jpg" },
  { name: "Orange Bamboo", photo: "speakers/Orange_Bamboo.svg" },
  { name: "Cryptosquid", photo: "speakers/Cryptosquid.png" },
  { name: "Bebop", photo: "speakers/Bebop.png" },
  { name: "Stoa Otter", photo: "speakers/Stoa_Otter.png" },
  { name: "Soy Tierra Fertil", photo: "speakers/Soy_Tierra_Fertil.png" },
  { name: "Guerrilla", photo: "speakers/Guerrilla.jpg" },
  { name: "Marce", photo: "speakers/Marce.jpg" },
  { name: "Jordi Satlantis", photo: "speakers/Jordi_Satlantis.jpg" },
];

type Props = {
  startFrame: number;
  durationFrames: number;
  cols?: number;
  rows?: number;
  speakers?: SpeakerCell[];
};

export const SpeakersMatrix: React.FC<Props> = ({
  startFrame,
  durationFrames,
  cols = 8,
  rows = 4,
  speakers = DEFAULT_SPEAKERS,
}) => {
  const frame = useCurrentFrame();
  const local = frame - startFrame;
  const fps = 24;
  const easeOut = Easing.out(Easing.cubic);

  // Block opacity (fade-in 600ms, fade-out 800ms)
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

  // Per-cell reveal: left-to-right, top-to-bottom. Each cell ~0.28s offset.
  const CELL_STAGGER = 0.28 * fps; // ~6.7 frames
  const CELL_ENTRY = 0.35 * fps;   // ~8.4 frames entry duration

  const cells = [];
  for (let i = 0; i < rows * cols; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const speaker = speakers[i];

    const cellStart = i * CELL_STAGGER;
    const cellProgress = interpolate(local, [cellStart, cellStart + CELL_ENTRY], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: easeOut,
    });

    if (!speaker) {
      // Empty cell — keep grid alignment.
      cells.push(<div key={i} />);
      continue;
    }

    // Scale-up pop + fade in for spotlight reveal
    const cellScale = interpolate(cellProgress, [0, 1], [0.7, 1], { extrapolateRight: "clamp" });
    cells.push(
      <div
        key={i}
        style={{
          opacity: cellProgress,
          transform: `scale(${cellScale})`,
          transformOrigin: "center center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
        }}
      >
        <div
          style={{
            width: 152,
            height: 152,
            backgroundImage: `url("${staticFile(speaker.photo)}")`,
            backgroundSize: "cover",
            backgroundPosition: "center 20%",
            backgroundColor: "#1A1A1A",
            border: "2px solid #4900F2",
            outline: "2px solid #0A0A0A",
          }}
        />
        <div
          style={{
            fontFamily: '"Hauser Condensed Bold", "Hauser Bold", sans-serif',
            fontSize: 18,
            letterSpacing: "0.04em",
            color: "#FFFFFF",
            textTransform: "uppercase",
            textAlign: "center",
            maxWidth: 180,
            lineHeight: 1.05,
          }}
        >
          {speaker.name}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: "180px 64px 200px 64px",
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
        gap: 24,
        alignItems: "center",
        justifyItems: "center",
        opacity: blockOpacity,
        zIndex: 10,
      }}
    >
      {cells}
    </div>
  );
};
