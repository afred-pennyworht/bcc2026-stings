import React from "react";

export const SlotBadge: React.FC<{ time: string; day: string; style?: React.CSSProperties }> = ({
  time,
  day,
  style,
}) => (
  <div className="slot-badge" style={style}>
    <span className="time">{time}</span>
    <span className="dot" />
    <span className="day">{day}</span>
  </div>
);
