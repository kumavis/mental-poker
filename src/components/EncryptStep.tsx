import { EquationGroup } from "./EquationGroup";
import { encrypt } from "../util/crypto";

interface EncryptStepProps {
  title: string;
  operationType: "alice-operation" | "bob-operation";
  actor: "Alice" | "Bob";
  inputValue: bigint;
  inputLabel: string;
  inputSubscript?: string;
  inputClass: string;
  encryptionKey: bigint;
  n: bigint;
  outputLabel: string;
  outputSubscript?: string;
  outputClass: string;
}

export function EncryptStep({
  title,
  operationType,
  actor,
  inputValue,
  inputLabel,
  inputSubscript,
  inputClass,
  encryptionKey,
  n,
  outputLabel,
  outputSubscript,
  outputClass,
}: EncryptStepProps) {
  const encryptedValue = encrypt(inputValue, encryptionKey, n);
  const actorSubscript = actor === "Alice" ? "A" : "B";

  return (
    <EquationGroup title={title} operationType={operationType}>
      <p className="test-step symbolic">
        <span className={inputClass}>
          {inputLabel}
          {inputSubscript && <sub>{inputSubscript}</sub>}
        </span>
        <sup className={`value-${actor.toLowerCase()}-key`}>
          K<sub>{actorSubscript}</sub>
        </sup>{" "}
        mod <span className="value-n">n</span> ={" "}
        <span className={outputClass}>
          {outputLabel}
          {outputSubscript && <sub>{outputSubscript}</sub>}
        </span>
      </p>
      <p className="test-step">
        <span className={inputClass}>{inputValue.toString()}</span>
        <sup className={`value-${actor.toLowerCase()}-key`}>
          {encryptionKey.toString()}
        </sup>{" "}
        mod <span className="value-n">{n.toString()}</span> ={" "}
        <span className={outputClass}>{encryptedValue.toString()}</span>
      </p>
    </EquationGroup>
  );
}
