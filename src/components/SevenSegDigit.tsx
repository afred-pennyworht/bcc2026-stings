import React from "react";

const SEGMENTS: Record<string, string[]> = {
  "0": ["a", "b", "c", "d", "e", "f"],
  "1": ["b", "c"],
  "2": ["a", "b", "d", "e", "g"],
  "3": ["a", "b", "c", "d", "g"],
  "4": ["b", "c", "f", "g"],
  "5": ["a", "c", "d", "f", "g"],
  "6": ["a", "c", "d", "e", "f", "g"],
  "7": ["a", "b", "c"],
  "8": ["a", "b", "c", "d", "e", "f", "g"],
  "9": ["a", "b", "c", "d", "f", "g"],
};

const ON = "#FF6400";
const ON_GLOW = "rgba(255,100,0,0.55)";
const OFF = "rgba(255,100,0,0.08)";

type Props = { digit: string; height?: number };

export const SevenSegDigit: React.FC<Props> = ({ digit, height = 360 }) => {
  const active = new Set(SEGMENTS[digit] ?? []);
  const w = height * 0.6;
  const seg = (id: string) => (active.has(id) ? ON : OFF);
  const glow = (id: string) =>
    active.has(id) ? `drop-shadow(0 0 12px ${ON_GLOW}) drop-shadow(0 0 22px ${ON_GLOW})` : "none";

  return (
    <svg
      viewBox="0 0 100 160"
      style={{ height, width: w, display: "block" }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <polygon points="14,8 86,8 78,16 22,16" fill={seg("a")} style={{ filter: glow("a") }} />
      <polygon points="88,12 96,18 96,68 90,76 84,68 84,18" fill={seg("b")} style={{ filter: glow("b") }} />
      <polygon points="88,84 96,92 96,142 88,148 84,142 84,92" fill={seg("c")} style={{ filter: glow("c") }} />
      <polygon points="14,152 86,152 78,144 22,144" fill={seg("d")} style={{ filter: glow("d") }} />
      <polygon points="4,84 12,76 16,84 16,142 12,148 4,142" fill={seg("e")} style={{ filter: glow("e") }} />
      <polygon points="4,18 12,12 16,18 16,68 12,76 4,68" fill={seg("f")} style={{ filter: glow("f") }} />
      <polygon points="14,80 22,72 78,72 86,80 78,88 22,88" fill={seg("g")} style={{ filter: glow("g") }} />
    </svg>
  );
};

export const SevenSegDisplay: React.FC<{ value: string; height?: number; gap?: number }> = ({
  value,
  height = 360,
  gap = 40,
}) => (
  <div
    style={{
      display: "flex",
      gap,
      padding: 40,
      background: "#0A0A0A",
      border: "2px solid rgba(255,100,0,0.18)",
      borderRadius: 8,
      boxShadow: "inset 0 0 60px rgba(255,100,0,0.08)",
    }}
  >
    {value.split("").map((d, i) => (
      <SevenSegDigit key={i} digit={d} height={height} />
    ))}
  </div>
);
