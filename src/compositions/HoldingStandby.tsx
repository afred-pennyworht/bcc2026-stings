import React from "react";
import { AbsoluteFill } from "remotion";
import { BCCLockup } from "../components/BCCLockup";
import { TypeTag } from "../components/TypeTag";
import { ChromeBg } from "../components/ChromeBg";
import "../styles.css";

export const HoldingStandby: React.FC = () => (
  <AbsoluteFill style={{ background: "#0A0A0A" }}>
    <div className="kn-bg" />
    <ChromeBg />
    <BCCLockup />
    <TypeTag>STANDBY</TypeTag>
    <div className="kn-rule top" />
    <div className="kn-rule bottom" />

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
      <div
        style={{
          fontFamily: '"Hauser Condensed Bold", "Hauser Bold", sans-serif',
          fontSize: 28,
          letterSpacing: "0.34em",
          color: "#FF6400",
          textAlign: "center",
        }}
      >
        <span style={{ color: "#FFFFFF" }}>// </span>29–30 MAYO · BARCELONA
      </div>

      <div
        style={{
          fontFamily: '"Hauser Bold", sans-serif',
          fontSize: 320,
          lineHeight: 0.85,
          letterSpacing: "-0.03em",
          color: "#FFFFFF",
          textAlign: "center",
          textTransform: "uppercase",
        }}
      >
        BCC 2026
      </div>

      <div
        style={{
          fontFamily: '"Hauser Condensed Bold", "Hauser Bold", sans-serif',
          fontSize: 36,
          letterSpacing: "0.18em",
          color: "#FF6400",
          textAlign: "center",
          textTransform: "uppercase",
          paddingLeft: 24,
          borderLeft: "4px solid #4900F2",
        }}
      >
        Barcelona Cyphers Conference
      </div>
    </div>
  </AbsoluteFill>
);
