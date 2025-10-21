import { OriginalMessageStep } from "./OriginalMessageStep";
import { EncryptStep } from "./EncryptStep";
import { encrypt } from "../util/crypto";

interface DoubleEncryptionFlowProps {
  userMessageNum: number;
  aliceK: string;
  bobK: string;
  n: bigint;
  aliceThenBobEncrypted: bigint;
  bobThenAliceEncrypted: bigint;
}

export function DoubleEncryptionFlow({
  userMessageNum,
  aliceK,
  bobK,
  n,
  aliceThenBobEncrypted,
  bobThenAliceEncrypted,
}: DoubleEncryptionFlowProps) {
  const encryptionMatch = aliceThenBobEncrypted === bobThenAliceEncrypted;

  return (
    <div className="double-crypto">
      <h3>Encryption</h3>
      <div className="crypto-flow">
        <div className="flow-column">
          <h4>Path 1: Alice → Bob</h4>
          <OriginalMessageStep messageValue={BigInt(userMessageNum)} />
          <EncryptStep
            title="Alice encrypts:"
            operationType="alice-operation"
            actor="Alice"
            inputValue={BigInt(userMessageNum)}
            inputLabel="m"
            inputClass="value-plaintext"
            encryptionKey={BigInt(aliceK)}
            n={n}
            outputLabel="c"
            outputSubscript="A"
            outputClass="value-alice-encrypted"
          />
          <EncryptStep
            title="Bob encrypts:"
            operationType="bob-operation"
            actor="Bob"
            inputValue={encrypt(BigInt(userMessageNum), BigInt(aliceK), n)}
            inputLabel="c"
            inputSubscript="A"
            inputClass="value-alice-encrypted"
            encryptionKey={BigInt(bobK)}
            n={n}
            outputLabel="c"
            outputSubscript="AB"
            outputClass="value-double-encrypted"
          />
        </div>

        <div className="flow-column">
          <h4>Path 2: Bob → Alice</h4>
          <OriginalMessageStep messageValue={BigInt(userMessageNum)} />
          <EncryptStep
            title="Bob encrypts:"
            operationType="bob-operation"
            actor="Bob"
            inputValue={BigInt(userMessageNum)}
            inputLabel="m"
            inputClass="value-plaintext"
            encryptionKey={BigInt(bobK)}
            n={n}
            outputLabel="c"
            outputSubscript="B"
            outputClass="value-bob-encrypted"
          />
          <EncryptStep
            title="Alice encrypts:"
            operationType="alice-operation"
            actor="Alice"
            inputValue={encrypt(BigInt(userMessageNum), BigInt(bobK), n)}
            inputLabel="c"
            inputSubscript="B"
            inputClass="value-bob-encrypted"
            encryptionKey={BigInt(aliceK)}
            n={n}
            outputLabel="c"
            outputSubscript="BA"
            outputClass="value-double-encrypted"
          />
        </div>
      </div>

      <div className="commutative-verification">
        <h4>Encryption Verification:</h4>
        <p className="verification-item">
          <span className="value-alice-encrypted">
            E<sub>A</sub>
          </span>
          (
          <span className="value-bob-encrypted">
            E<sub>B</sub>
          </span>
          (<span className="value-plaintext">m</span>)) ={" "}
          <span className="value-double-encrypted">
            {aliceThenBobEncrypted.toString()}
          </span>
        </p>
        <p className="verification-item">
          <span className="value-bob-encrypted">
            E<sub>B</sub>
          </span>
          (
          <span className="value-alice-encrypted">
            E<sub>A</sub>
          </span>
          (<span className="value-plaintext">m</span>)) ={" "}
          <span className="value-double-encrypted">
            {bobThenAliceEncrypted.toString()}
          </span>
        </p>
        {encryptionMatch ? (
          <p className="verify-success">
            ✓ Commutative property verified! Both encryption paths produce the
            same result.
          </p>
        ) : (
          <p className="verify-fail">✗ Encryption paths do not match</p>
        )}
      </div>
    </div>
  );
}
