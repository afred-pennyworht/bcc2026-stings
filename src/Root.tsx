import React from "react";
import { Composition } from "remotion";
import { StingCharlaVa } from "./compositions/StingCharlaVa";
import { StingPanel } from "./compositions/StingPanel";
import { StingKeynote } from "./compositions/StingKeynote";
import { HoldingStandby } from "./compositions/HoldingStandby";
import { StingIntro, TOTAL_FRAMES as INTRO_FRAMES } from "./compositions/StingIntro";
import charlaData from "./data/slot.charla.marcellus.json";
import panelData from "./data/slot.panel.readytoprepare.json";
import keynoteData from "./data/slot.keynote.efrat.json";
import type { SlotData } from "./types";

export const Root: React.FC = () => (
  <>
    <Composition
      id="StingCharlaVa"
      component={StingCharlaVa}
      durationInFrames={624}
      fps={24}
      width={1920}
      height={1080}
      defaultProps={charlaData as SlotData}
    />
    <Composition
      id="StingPanel"
      component={StingPanel}
      durationInFrames={624}
      fps={24}
      width={1920}
      height={1080}
      defaultProps={panelData as SlotData}
    />
    <Composition
      id="StingKeynote"
      component={StingKeynote}
      durationInFrames={624}
      fps={24}
      width={1920}
      height={1080}
      defaultProps={keynoteData as SlotData}
    />
    <Composition
      id="HoldingStandby"
      component={HoldingStandby}
      durationInFrames={1}
      fps={24}
      width={1920}
      height={1080}
    />
    <Composition
      id="StingIntro"
      component={StingIntro}
      durationInFrames={INTRO_FRAMES}
      fps={24}
      width={1920}
      height={1080}
    />
  </>
);
