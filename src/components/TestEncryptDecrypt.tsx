interface TestEncryptDecryptProps {
  player: "Alice" | "Bob";
  k: string;
  l: bigint;
  n: bigint;
  testMessage: bigint;
  encrypted: bigint;
  decrypted: bigint;
}

export function TestEncryptDecrypt({
  player,
  k,
  l,
  n,
  testMessage,
  encrypted,
  decrypted,
}: TestEncryptDecryptProps) {
  const operationType =
    player === "Alice" ? "alice-operation" : "bob-operation";
  const subscript = player === "Alice" ? "A" : "B";
  const kClass = player === "Alice" ? "value-alice-key" : "value-bob-key";
  const lClass = player === "Alice" ? "value-alice-l" : "value-bob-l";
  const encryptedClass =
    player === "Alice" ? "value-alice-encrypted" : "value-bob-encrypted";

  const isVerified = decrypted === testMessage;

  return (
    <>
      <div className={`equation-group ${operationType}`}>
        <h5>Test Encrypt (m = {testMessage.toString()}):</h5>
        <p className="test-step symbolic">
          <span className="value-plaintext">m</span>
          <sup className={kClass}>
            K<sub>{subscript}</sub>
          </sup>{" "}
          mod <span className="value-n">n</span> ={" "}
          <span className={encryptedClass}>c</span>
        </p>
        <p className="test-step">
          <span className="value-plaintext">{testMessage.toString()}</span>
          <sup className={kClass}>{k}</sup> mod{" "}
          <span className="value-n">{n.toString()}</span> ={" "}
          <span className={encryptedClass}>{encrypted.toString()}</span>
        </p>
      </div>
      <div className={`equation-group ${operationType}`}>
        <h5>Test Decrypt:</h5>
        <p className="test-step symbolic">
          <span className={encryptedClass}>c</span>
          <sup className={lClass}>
            L<sub>{subscript}</sub>
          </sup>{" "}
          mod <span className="value-n">n</span> ={" "}
          <span className="value-plaintext">m</span>
        </p>
        <p className="test-step">
          <span className={encryptedClass}>{encrypted.toString()}</span>
          <sup className={lClass}>{l.toString()}</sup> mod{" "}
          <span className="value-n">{n.toString()}</span> ={" "}
          <span className="value-plaintext">{decrypted.toString()}</span>
          {isVerified ? (
            <span className="test-verify success"> ✓</span>
          ) : (
            <span className="test-verify fail"> ✗</span>
          )}
        </p>
      </div>
    </>
  );
}
