import { EquationGroup } from "./EquationGroup";
import { encrypt } from "../util/crypto";

interface DecryptStepProps {
  title: string;
  operationType: "alice-operation" | "bob-operation";
  actor: "Alice" | "Bob";
  inputValue: bigint;
  inputLabel: string;
  inputSubscript?: string;
  inputClass: string;
  decryptionKey: bigint;
  n: bigint;
  outputLabel: string;
  outputSubscript?: string;
  outputClass: string;
  isStrongOutput?: boolean;
}

export function DecryptStep({
  title,
  operationType,
  actor,
  inputValue,
  inputLabel,
  inputSubscript,
  inputClass,
  decryptionKey,
  n,
  outputLabel,
  outputSubscript,
  outputClass,
  isStrongOutput = false,
}: DecryptStepProps) {
  const decryptedValue = encrypt(inputValue, decryptionKey, n);
  const actorSubscript = actor === "Alice" ? "A" : "B";

  return (
    <EquationGroup title={title} operationType={operationType}>
      <p className="test-step symbolic">
        <span className={inputClass}>
          {inputLabel}
          {inputSubscript && <sub>{inputSubscript}</sub>}
        </span>
        <sup className={`value-${actor.toLowerCase()}-l`}>
          L<sub>{actorSubscript}</sub>
        </sup>{" "}
        mod <span className="value-n">n</span> ={" "}
        <span className={outputClass}>
          {outputLabel}
          {outputSubscript && <sub>{outputSubscript}</sub>}
        </span>
      </p>
      <p className="test-step">
        <span className={inputClass}>{inputValue.toString()}</span>
        <sup className={`value-${actor.toLowerCase()}-l`}>
          {decryptionKey.toString()}
        </sup>{" "}
        mod <span className="value-n">{n.toString()}</span> ={" "}
        {isStrongOutput ? (
          <strong className={outputClass}>{decryptedValue.toString()}</strong>
        ) : (
          <span className={outputClass}>{decryptedValue.toString()}</span>
        )}
      </p>
    </EquationGroup>
  );
}
