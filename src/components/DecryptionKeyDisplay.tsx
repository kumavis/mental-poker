interface DecryptionKeyDisplayProps {
  player: "Alice" | "Bob";
  k: string;
  l: bigint;
  phi: bigint;
}

export function DecryptionKeyDisplay({
  player,
  k,
  l,
  phi,
}: DecryptionKeyDisplayProps) {
  const operationType =
    player === "Alice" ? "alice-operation" : "bob-operation";
  const subscript = player === "Alice" ? "A" : "B";
  const kClass = player === "Alice" ? "value-alice-key" : "value-bob-key";
  const lClass = player === "Alice" ? "value-alice-l" : "value-bob-l";

  return (
    <div className={`equation-group ${operationType}`}>
      <h5>Decryption Key:</h5>
      <p className="test-step symbolic">
        <span className={kClass}>
          K<sub>{subscript}</sub>
        </span>{" "}
        ×{" "}
        <span className={lClass}>
          L<sub>{subscript}</sub>
        </span>{" "}
        ≡ 1 (mod <span className="value-phi">φ(n)</span>)
      </p>
      <p className="test-step symbolic">
        <span className={lClass}>
          L<sub>{subscript}</sub>
        </span>{" "}
        ={" "}
        <span className={kClass}>
          K<sub>{subscript}</sub>
        </span>
        <sup>-1</sup> mod <span className="value-phi">φ(n)</span>
      </p>
      <p className="test-step">
        <span className={lClass}>
          L<sub>{subscript}</sub>
        </span>{" "}
        = <span className={kClass}>{k}</span>
        <sup>-1</sup> mod <span className="value-phi">{phi.toString()}</span> ={" "}
        <strong className={lClass}>{l.toString()}</strong>
      </p>
    </div>
  );
}
