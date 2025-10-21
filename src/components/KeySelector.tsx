import { type ChangeEvent } from "react";

interface KeySelectorProps {
  player: "Alice" | "Bob";
  selectedK: string;
  validKs: number[];
  onKChange: (e: ChangeEvent<HTMLSelectElement>) => void;
}

export function KeySelector({
  player,
  selectedK,
  validKs,
  onKChange,
}: KeySelectorProps) {
  const operationType = player === "Alice" ? "alice-operation" : "bob-operation";
  const subscript = player === "Alice" ? "A" : "B";

  return (
    <div className={`equation-group ${operationType}`}>
      <h5>
        Select K<sub>{subscript}</sub>:
      </h5>
      <select
        id={`${player.toLowerCase()}-k-select`}
        value={selectedK}
        onChange={onKChange}
        className="k-select"
      >
        <option value="">-- Choose K --</option>
        {validKs.map((k) => (
          <option key={k} value={k}>
            {k}
          </option>
        ))}
      </select>
    </div>
  );
}
