import React from "react";
import { staticFile } from "remotion";
import type { SlotSpeaker } from "../types";

export const PanelCard: React.FC<{ s: SlotSpeaker; style?: React.CSSProperties }> = ({ s, style }) => (
  <div className={"pcard" + (s.role === "moderator" ? " mod" : "")} style={style}>
    {s.role === "moderator" && <div className="modtag">// MODERADOR</div>}
    <div className="ph" style={{ backgroundImage: `url("${staticFile(s.photo_path)}")` }} />
    <div className="meta">
      <div className="pname">{s.name}</div>
    </div>
  </div>
);
