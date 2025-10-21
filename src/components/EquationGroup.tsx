import { type ReactNode } from "react";

interface EquationGroupProps {
  title: string;
  operationType?: "neutral" | "alice-operation" | "bob-operation";
  children: ReactNode;
}

export function EquationGroup({
  title,
  operationType = "neutral",
  children,
}: EquationGroupProps) {
  return (
    <div className={`equation-group ${operationType}`}>
      <h5>{title}</h5>
      {children}
    </div>
  );
}
