import { DecryptStep } from "./DecryptStep";
import { encrypt } from "../util/crypto";

interface DoubleDecryptionFlowProps {
  userMessageNum: number;
  aliceK: string;
  bobK: string;
  aliceL: bigint;
  bobL: bigint;
  n: bigint;
  aliceThenBobEncrypted: bigint;
  bobThenAliceEncrypted: bigint;
  decryptedBobThenAlice: bigint;
  decryptedAliceThenBob: bigint;
}

export function DoubleDecryptionFlow({
  userMessageNum,
  aliceK,
  bobK,
  aliceL,
  bobL,
  n,
  aliceThenBobEncrypted,
  bobThenAliceEncrypted,
  decryptedBobThenAlice,
  decryptedAliceThenBob,
}: DoubleDecryptionFlowProps) {
  const decryptionMatch =
    decryptedBobThenAlice === BigInt(userMessageNum) &&
    decryptedAliceThenBob === BigInt(userMessageNum);

  return (
    <div className="double-crypto">
      <h3>Decryption</h3>
      <div className="crypto-flow">
        <div className="flow-column">
          <h4>Path 1: Alice → Bob (Decrypt reverse order)</h4>
          <div className="equation-group neutral">
            <h5>Starting from:</h5>
            <p className="test-step">
              <span className="value-double-encrypted">
                c<sub>AB</sub>
              </span>{" "}
              ={" "}
              <span className="value-double-encrypted">
                {aliceThenBobEncrypted.toString()}
              </span>
            </p>
          </div>
          <DecryptStep
            title="Bob decrypts:"
            operationType="bob-operation"
            actor="Bob"
            inputValue={aliceThenBobEncrypted}
            inputLabel="c"
            inputSubscript="AB"
            inputClass="value-double-encrypted"
            decryptionKey={bobL}
            n={n}
            outputLabel="c"
            outputSubscript="A"
            outputClass="value-alice-encrypted"
          />
          <DecryptStep
            title="Alice decrypts:"
            operationType="alice-operation"
            actor="Alice"
            inputValue={encrypt(BigInt(userMessageNum), BigInt(aliceK), n)}
            inputLabel="c"
            inputSubscript="A"
            inputClass="value-alice-encrypted"
            decryptionKey={aliceL}
            n={n}
            outputLabel="m"
            outputClass="value-plaintext"
            isStrongOutput={true}
          />
        </div>

        <div className="flow-column">
          <h4>Path 2: Bob → Alice (Decrypt reverse order)</h4>
          <div className="equation-group neutral">
            <h5>Starting from:</h5>
            <p className="test-step">
              <span className="value-double-encrypted">
                c<sub>BA</sub>
              </span>{" "}
              ={" "}
              <span className="value-double-encrypted">
                {bobThenAliceEncrypted.toString()}
              </span>
            </p>
          </div>
          <DecryptStep
            title="Alice decrypts:"
            operationType="alice-operation"
            actor="Alice"
            inputValue={bobThenAliceEncrypted}
            inputLabel="c"
            inputSubscript="BA"
            inputClass="value-double-encrypted"
            decryptionKey={aliceL}
            n={n}
            outputLabel="c"
            outputSubscript="B"
            outputClass="value-bob-encrypted"
          />
          <DecryptStep
            title="Bob decrypts:"
            operationType="bob-operation"
            actor="Bob"
            inputValue={encrypt(BigInt(userMessageNum), BigInt(bobK), n)}
            inputLabel="c"
            inputSubscript="B"
            inputClass="value-bob-encrypted"
            decryptionKey={bobL}
            n={n}
            outputLabel="m"
            outputClass="value-plaintext"
            isStrongOutput={true}
          />
        </div>
      </div>

      <div className="commutative-verification">
        <h4>Decryption Verification:</h4>
        <p className="verification-item">
          Path 1 result:{" "}
          <span className="value-plaintext">
            {decryptedBobThenAlice.toString()}
          </span>
        </p>
        <p className="verification-item">
          Path 2 result:{" "}
          <span className="value-plaintext">
            {decryptedAliceThenBob.toString()}
          </span>
        </p>
        <p className="verification-item">
          Original message:{" "}
          <span className="value-plaintext">{userMessageNum}</span>
        </p>
        {decryptionMatch ? (
          <p className="verify-success">
            ✓ Both decryption paths successfully recovered the original
            plaintext!
          </p>
        ) : (
          <p className="verify-fail">
            ✗ Decryption paths do not match the original
          </p>
        )}
      </div>
    </div>
  );
}
