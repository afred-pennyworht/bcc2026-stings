import React from "react";

export const TypeTag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="type-tag">{children}</div>
);
