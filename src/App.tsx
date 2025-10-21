import { useState, type ChangeEvent } from "react";
import { findValidKs, computeL, encrypt, decrypt } from "./util/crypto";
import { usePrimeTests } from "./hooks/usePrimeTests";
import { KeySelector } from "./components/KeySelector";
import { DecryptionKeyDisplay } from "./components/DecryptionKeyDisplay";
import { TestEncryptDecrypt } from "./components/TestEncryptDecrypt";
import { DoubleEncryptionFlow } from "./components/DoubleEncryptionFlow";
import { DoubleDecryptionFlow } from "./components/DoubleDecryptionFlow";
import mentalPokerLogo from "./assets/mental poker.png";
import "./App.css";

function App() {
  const [n, setN] = useState<bigint>(101n);
  const [inputValue, setInputValue] = useState<string>("101");
  const [inputError, setInputError] = useState<string>("");
  const [isNExplainerOpen, setIsNExplainerOpen] = useState<boolean>(false);
  const [isPrimeTestsOpen, setIsPrimeTestsOpen] = useState<boolean>(false);

  // Primality test results from hook
  const primeTests = usePrimeTests(n);

  // Alice's keys
  const [aliceK, setAliceK] = useState<string>("");
  const [aliceL, setAliceL] = useState<bigint | null>(null);

  // Bob's keys
  const [bobK, setBobK] = useState<string>("");
  const [bobL, setBobL] = useState<bigint | null>(null);

  // User message
  const [userMessage, setUserMessage] = useState<string>("");

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);

    // Clear error initially
    setInputError("");

    try {
      if (value.trim() === "") {
        setInputError("Please enter a number");
        return;
      }

      // Check for decimal points
      if (value.includes(".")) {
        setInputError("Must be a whole number (no decimals)");
        return;
      }

      // Check for invalid characters
      if (!/^-?\d+$/.test(value.trim())) {
        setInputError("Invalid number format");
        return;
      }

      const num = BigInt(value);

      // Check if number is too small
      if (num <= 1n) {
        setInputError("Must be greater than 1");
        return;
      }

      // Valid input - update n and reset everything
      setN(num);
      setAliceK("");
      setAliceL(null);
      setBobK("");
      setBobL(null);
      setUserMessage("");
    } catch (error) {
      setInputError("Invalid number format");
      console.error("Invalid number:", error);
    }
  };

  const handleSuggestedPrime = (primeValue: string) => {
    setInputValue(primeValue);
    setInputError(""); // Clear any errors
    const num = BigInt(primeValue);
    setN(num);
    // Reset everything when n changes
    setAliceK("");
    setAliceL(null);
    setBobK("");
    setBobL(null);
    setUserMessage("");
  };

  const checkResult = primeTests.anyPrime;

  // Calculate valid K values if n is prime
  const validKs = checkResult ? findValidKs(n - 1n) : [];
  const validKsNumbers = validKs.map((k) => Number(k));

  // Handle Alice's K selection
  const handleAliceKChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const k = e.target.value;
    setAliceK(k);
    if (k && checkResult) {
      try {
        const l = computeL(BigInt(k), n - 1n);
        setAliceL(l);
      } catch (error) {
        console.error("Error computing Alice's L:", error);
        setAliceL(null);
      }
    } else {
      setAliceL(null);
    }
  };

  // Handle Bob's K selection
  const handleBobKChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const k = e.target.value;
    setBobK(k);
    if (k && checkResult) {
      try {
        const l = computeL(BigInt(k), n - 1n);
        setBobL(l);
      } catch (error) {
        console.error("Error computing Bob's L:", error);
        setBobL(null);
      }
    } else {
      setBobL(null);
    }
  };

  // Handle user message input
  const handleUserMessageChange = (e: ChangeEvent<HTMLInputElement>) => {
    setUserMessage(e.target.value);
  };

  // Test encryption/decryption for Alice with m = 25
  let aliceTestEncrypted: bigint | null = null;
  let aliceTestDecrypted: bigint | null = null;
  if (aliceK && aliceL !== null && checkResult) {
    try {
      aliceTestEncrypted = encrypt(25n, BigInt(aliceK), n);
      aliceTestDecrypted = decrypt(aliceTestEncrypted, aliceL, n);
    } catch (error) {
      console.error("Error in Alice's test:", error);
    }
  }

  // Test encryption/decryption for Bob with m = 25
  let bobTestEncrypted: bigint | null = null;
  let bobTestDecrypted: bigint | null = null;
  if (bobK && bobL !== null && checkResult) {
    try {
      bobTestEncrypted = encrypt(25n, BigInt(bobK), n);
      bobTestDecrypted = decrypt(bobTestEncrypted, bobL, n);
    } catch (error) {
      console.error("Error in Bob's test:", error);
    }
  }

  // Double encryption with user message
  let userMessageNum: number | null = null;
  let aliceThenBobEncrypted: bigint | null = null;
  let bobThenAliceEncrypted: bigint | null = null;
  let decryptedBobThenAlice: bigint | null = null;
  let decryptedAliceThenBob: bigint | null = null;

  if (
    userMessage &&
    aliceK &&
    aliceL !== null &&
    bobK &&
    bobL !== null &&
    checkResult
  ) {
    try {
      const m = BigInt(userMessage);
      if (m >= 0n && m < n) {
        userMessageNum = Number(m);
        try {
          // Encrypt: Alice then Bob
          const aliceEncrypted = encrypt(m, BigInt(aliceK), n);
          aliceThenBobEncrypted = encrypt(aliceEncrypted, BigInt(bobK), n);

          // Encrypt: Bob then Alice
          const bobEncrypted = encrypt(m, BigInt(bobK), n);
          bobThenAliceEncrypted = encrypt(bobEncrypted, BigInt(aliceK), n);

          // Decrypt: Bob then Alice (reverse of Alice then Bob)
          const bobDecrypted = decrypt(aliceThenBobEncrypted, bobL, n);
          decryptedBobThenAlice = decrypt(bobDecrypted, aliceL, n);

          // Decrypt: Alice then Bob (reverse of Bob then Alice)
          const aliceDecrypted = decrypt(bobThenAliceEncrypted, aliceL, n);
          decryptedAliceThenBob = decrypt(aliceDecrypted, bobL, n);
        } catch (error) {
          console.error("Error in double encryption:", error);
        }
      }
    } catch (error) {
      console.error("Invalid message number:", error);
    }
  }

  return (
    <div className="container">
      <div className="logo-container">
        <img src={mentalPokerLogo} alt="Mental Poker Logo" className="logo" />
      </div>
      <h1>Mental Poker</h1>

      {/* Introduction Section */}
      <div className="section intro-section">
        <h2>Interactive Cryptography Notebook</h2>
        <p>
          <strong>Mental Poker</strong> is a cryptographic protocol that allows
          two or more players to play a fair game of poker over a distance
          without a trusted third party. Using commutative encryption, players
          can shuffle and deal cards in a way that prevents cheating while
          keeping each player's hand secret until revealed.
        </p>
        <p>
          This interactive notebook demonstrates the core cryptographic
          principles behind Mental Poker using modular exponentiation. You can
          explore how commutative encryption allows multiple parties to encrypt
          and decrypt messages in any order while arriving at the same result.
        </p>
        <p className="paper-reference">
          📄 This is a companion tool to the paper:{" "}
          <a
            href="https://people.csail.mit.edu/rivest/pubs/SRA81.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="paper-link"
          >
            "Mental Poker" by Shamir, Rivest, and Adleman (1981)
          </a>{" "}
          - Follow along with the paper to understand the mathematical
          foundations and security properties of the protocol.
        </p>
      </div>

      <div className="section prime-form">
        <div className="form-group">
          <label htmlFor="number-input">Enter a prime number (n):</label>
          <input
            id="number-input"
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            className={`number-input ${inputError ? "input-error" : ""}`}
            placeholder="e.g., 101"
          />
          {inputError && <div className="error-message">{inputError}</div>}
          <div className="suggested-primes">
            <span className="suggested-label">Suggestions:</span>
            <button
              type="button"
              className="suggested-prime-btn"
              onClick={() => handleSuggestedPrime("97")}
            >
              97 (small)
            </button>
            <button
              type="button"
              className="suggested-prime-btn"
              onClick={() =>
                handleSuggestedPrime("170141183460469231731687303715884105727")
              }
            >
              2<sup>127</sup> - 1 (large)
            </button>
          </div>

          {/* N Explainer - Collapsible */}
          <div className="explainer-box collapsed">
            <button
              type="button"
              className="explainer-toggle"
              onClick={() => setIsNExplainerOpen(!isNExplainerOpen)}
              aria-expanded={isNExplainerOpen}
            >
              <span className="toggle-icon">
                {isNExplainerOpen ? "▼" : "▶"}
              </span>
              <span>The Role of N (Modulus)</span>
            </button>
            {isNExplainerOpen && (
              <div className="explainer-content">
                <p>
                  The prime number <span className="value-n">n</span> serves as
                  the <strong>modulus</strong> for all encryption operations. It
                  defines the mathematical field in which computations occur.
                </p>
                <p>
                  <strong>Key Limitation:</strong> All keys must be less than{" "}
                  <span className="value-n">n</span> and coprime with{" "}
                  <span className="value-n">n</span>.
                </p>
                <p>
                  <strong>Message Limitation:</strong> Any message{" "}
                  <span className="value-plaintext">m</span> must satisfy{" "}
                  <code>
                    0 ≤ m &lt; <span className="value-n">n</span>
                  </code>
                  . This means <span className="value-n">n</span> sets an upper
                  bound on the size of messages you can encrypt. For example,
                  with <span className="value-n">n = {n.toString()}</span>, you
                  can only encrypt integers from 0 to {(n - 1n).toString()}.
                </p>
                <p>
                  For encrypting standard playing cards, we can assign each card
                  a unique integer value, so we need a modulus that is at least
                  52.
                </p>
                <p>
                  In simple modular encryption systems like this one, certain
                  message values called <strong>"degenerate plaintexts"</strong>{" "}
                  produce predictable results that reveal information about the
                  message. For example, encrypting m = 0 always encrypts to 0
                  and m = 1 always encrypts to 1. Similarly, m = n - 1 always
                  encrypts to n - 1. These values are mathematically valid but
                  cryptographically unsafe, because they leak structure and make
                  the encryption deterministic.
                </p>
                <p>
                  Modern cryptography usually uses a mix of two methods, called
                  hybrid encryption. The first method, asymmetric encryption
                  (like RSA or elliptic-curve cryptography), uses special math
                  with very large numbers to securely share a small secret key
                  between parties. The second method, symmetric encryption (like
                  AES or ChaCha20), uses that shared key to quickly encrypt and
                  decrypt large amounts of data. Since asymmetric encryption is
                  secure but slow, and symmetric encryption is fast but needs a
                  shared key, combining them gives the best of both
                  worlds—strong security and high performance. This approach is
                  used in most real systems today, including HTTPS, PGP, and
                  Signal.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Primality test results - Collapsible */}
        <div className="prime-tests">
          <button
            type="button"
            className="prime-tests-toggle"
            onClick={() => setIsPrimeTestsOpen(!isPrimeTestsOpen)}
            aria-expanded={isPrimeTestsOpen}
          >
            <span className="toggle-icon">{isPrimeTestsOpen ? "▼" : "▶"}</span>
            <span className="prime-tests-title">Primality Tests:</span>
            <span
              className={`prime-result ${checkResult ? "prime" : "composite"}`}
            >
              {checkResult ? "✅ Prime" : "❌ Composite"}
            </span>
          </button>
          {isPrimeTestsOpen && (
            <div className="test-results">
              <div className="test-result">
                <span className="test-name">Trial Division:</span>
                <span
                  className={`test-status ${primeTests.trialDivision.status}`}
                >
                  {primeTests.trialDivision.status === "running" &&
                    "⏳ Running..."}
                  {primeTests.trialDivision.status === "completed" &&
                    (primeTests.trialDivision.isPrime
                      ? "✅ Prime"
                      : "❌ Composite")}
                  {primeTests.trialDivision.status === "timeout" &&
                    "⏱️ Timeout"}
                  {primeTests.trialDivision.status === "error" && "❌ Error"}
                  {primeTests.trialDivision.status === "pending" &&
                    "⏸️ Pending"}
                  {primeTests.trialDivision.factor && (
                    <span className="factor-found">
                      {" "}
                      (factor: {primeTests.trialDivision.factor})
                    </span>
                  )}
                </span>
                {primeTests.trialDivision.timeMs !== null && (
                  <span className="test-time">
                    {primeTests.trialDivision.status === "timeout"
                      ? ">5000ms"
                      : `${primeTests.trialDivision.timeMs.toFixed(2)}ms`}
                  </span>
                )}
              </div>

              <div className="test-result">
                <span className="test-name">Miller-Rabin:</span>
                <span
                  className={`test-status ${primeTests.millerRabin.status}`}
                >
                  {primeTests.millerRabin.status === "running" &&
                    "⏳ Running..."}
                  {primeTests.millerRabin.status === "completed" &&
                    (primeTests.millerRabin.isPrime
                      ? "✅ Probably Prime"
                      : "❌ Composite")}
                  {primeTests.millerRabin.status === "timeout" && "⏱️ Timeout"}
                  {primeTests.millerRabin.status === "error" && "❌ Error"}
                  {primeTests.millerRabin.status === "pending" && "⏸️ Pending"}
                </span>
                {primeTests.millerRabin.timeMs !== null && (
                  <span className="test-time">
                    {primeTests.millerRabin.status === "timeout"
                      ? ">5000ms"
                      : `${primeTests.millerRabin.timeMs.toFixed(2)}ms`}
                  </span>
                )}
              </div>

              <div className="test-result">
                <span className="test-name">Fermat Test:</span>
                <span className={`test-status ${primeTests.fermat.status}`}>
                  {primeTests.fermat.status === "running" && "⏳ Running..."}
                  {primeTests.fermat.status === "completed" &&
                    (primeTests.fermat.isPrime
                      ? "✅ Probably Prime"
                      : "❌ Composite")}
                  {primeTests.fermat.status === "timeout" && "⏱️ Timeout"}
                  {primeTests.fermat.status === "error" && "❌ Error"}
                  {primeTests.fermat.status === "pending" && "⏸️ Pending"}
                </span>
                {primeTests.fermat.timeMs !== null && (
                  <span className="test-time">
                    {primeTests.fermat.status === "timeout"
                      ? ">5000ms"
                      : `${primeTests.fermat.timeMs.toFixed(2)}ms`}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Phi display */}
        {checkResult && (
          <div className="phi-display">
            <p>
              φ(n) = n - 1 ={" "}
              <span className="value-phi">{(n - 1n).toString()}</span>
            </p>
          </div>
        )}
      </div>

      {/* Key Selection - Two Players */}
      {checkResult && validKsNumbers.length > 0 && (
        <div className="section">
          <h2>Step 1: Key Selection</h2>
          <p className="section-description">
            Each player selects an encryption key (K) coprime to{" "}
            <span className="value-phi">φ(n)</span>, then computes the
            decryption key (L).
          </p>
          <p className="ks-count">
            Showing {validKsNumbers.length} randomly selected valid K values
          </p>

          <div className="two-column">
            {/* Alice's Column */}
            <div className="flow-column">
              <h3>Alice</h3>

              <KeySelector
                player="Alice"
                selectedK={aliceK}
                validKs={validKsNumbers}
                onKChange={handleAliceKChange}
              />

              {aliceK && aliceL !== null && (
                <>
                  <DecryptionKeyDisplay
                    player="Alice"
                    k={aliceK}
                    l={aliceL}
                    phi={n - 1n}
                  />

                  {aliceTestEncrypted !== null &&
                    aliceTestDecrypted !== null && (
                      <TestEncryptDecrypt
                        player="Alice"
                        k={aliceK}
                        l={aliceL}
                        n={n}
                        testMessage={25n}
                        encrypted={aliceTestEncrypted}
                        decrypted={aliceTestDecrypted}
                      />
                    )}
                </>
              )}
            </div>

            {/* Bob's Column */}
            <div className="flow-column">
              <h3>Bob</h3>

              <KeySelector
                player="Bob"
                selectedK={bobK}
                validKs={validKsNumbers}
                onKChange={handleBobKChange}
              />

              {bobK && bobL !== null && (
                <>
                  <DecryptionKeyDisplay
                    player="Bob"
                    k={bobK}
                    l={bobL}
                    phi={n - 1n}
                  />

                  {bobTestEncrypted !== null && bobTestDecrypted !== null && (
                    <TestEncryptDecrypt
                      player="Bob"
                      k={bobK}
                      l={bobL}
                      n={n}
                      testMessage={25n}
                      encrypted={bobTestEncrypted}
                      decrypted={bobTestDecrypted}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Double Encryption Section */}
      {aliceK && aliceL !== null && bobK && bobL !== null && checkResult && (
        <div className="section">
          <h2>Step 2: Commutative Encryption</h2>
          <p className="section-description">
            Demonstrate that encryption order doesn't matter:{" "}
            <span className="value-alice-encrypted">
              E<sub>A</sub>
            </span>
            (
            <span className="value-bob-encrypted">
              E<sub>B</sub>
            </span>
            (<span className="value-plaintext">m</span>)) ={" "}
            <span className="value-bob-encrypted">
              E<sub>B</sub>
            </span>
            (
            <span className="value-alice-encrypted">
              E<sub>A</sub>
            </span>
            (<span className="value-plaintext">m</span>))
          </p>

          <div className="message-input-group">
            <label htmlFor="user-message-input">
              Enter a message (0 to{" "}
              <span className="value-n">{(n - 1n).toString()}</span>):
            </label>
            <input
              id="user-message-input"
              type="text"
              value={userMessage}
              onChange={handleUserMessageChange}
              placeholder="Enter integer to encrypt"
              className="message-input"
            />
          </div>

          {userMessage &&
            (() => {
              try {
                const msgBig = BigInt(userMessage);
                return msgBig < 0n || msgBig >= n;
              } catch {
                return true;
              }
            })() && (
              <p className="error-message">
                ⚠ Integer must be between 0 and{" "}
                <span className="value-n">{(n - 1n).toString()}</span>
              </p>
            )}

          {userMessageNum !== null &&
            aliceThenBobEncrypted !== null &&
            bobThenAliceEncrypted !== null && (
              <DoubleEncryptionFlow
                userMessageNum={userMessageNum}
                aliceK={aliceK}
                bobK={bobK}
                n={n}
                aliceThenBobEncrypted={aliceThenBobEncrypted}
                bobThenAliceEncrypted={bobThenAliceEncrypted}
              />
            )}

          {userMessageNum !== null &&
            aliceThenBobEncrypted !== null &&
            bobThenAliceEncrypted !== null &&
            decryptedBobThenAlice !== null &&
            decryptedAliceThenBob !== null &&
            aliceThenBobEncrypted === bobThenAliceEncrypted && (
              <DoubleDecryptionFlow
                userMessageNum={userMessageNum}
                aliceK={aliceK}
                bobK={bobK}
                aliceL={aliceL!}
                bobL={bobL!}
                n={n}
                aliceThenBobEncrypted={aliceThenBobEncrypted}
                bobThenAliceEncrypted={bobThenAliceEncrypted}
                decryptedBobThenAlice={decryptedBobThenAlice}
                decryptedAliceThenBob={decryptedAliceThenBob}
              />
            )}
        </div>
      )}
    </div>
  );
}

export default App;
