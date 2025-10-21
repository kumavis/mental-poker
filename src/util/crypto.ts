import { gcd, modInverse, modPow } from "./math";

/**
 * Deterministically generate a random-looking bigint from a seed
 * Uses a simple LCG (Linear Congruential Generator)
 */
function seededRandom(seed: bigint, max: bigint): bigint {
  // LCG parameters (from Numerical Recipes)
  const a = 1664525n;
  const c = 1013904223n;
  const m = 2n ** 32n;

  const next = (a * seed + c) % m;
  // Return a value between 0 and max-1
  return next % max;
}

/**
 * Find 10 deterministically selected valid K values
 * Uses seeded random selection to avoid generating all possibilities
 */
export function findValidKs(phi: bigint): bigint[] {
  const Ks: bigint[] = [];
  const maxAttempts = 10000; // Fixed attempts
  let seed = phi; // Use phi as the initial seed for determinism

  // We want 10 valid Ks
  const targetCount = 10;

  for (
    let attempt = 0;
    attempt < maxAttempts && Ks.length < targetCount;
    attempt++
  ) {
    // Generate next seed value
    seed = seededRandom(seed, 2n ** 32n);

    // Generate a candidate K between 2 and phi-1
    // Map the seed to the valid range
    const range = phi - 2n;
    if (range <= 0n) break;

    const K = 2n + (seed % range);

    // Check if this K is valid (coprime to phi) and not already in the list
    if (gcd(K, phi) === 1n && !Ks.includes(K)) {
      Ks.push(K);
    }
  }

  // Sort the Ks for consistent display
  Ks.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  return Ks;
}

// Compute the decryption exponent L = K⁻¹ mod φ(n)
export function computeL(K: bigint, phi: bigint): bigint {
  const L = modInverse(K, phi);
  if (L === null) {
    throw new Error(`No modular inverse exists: gcd(${K}, ${phi}) ≠ 1`);
  }
  return L;
}

export function encrypt(m: bigint, K: bigint, n: bigint): bigint {
  return modPow(m, K, n);
}

export function decrypt(c: bigint, L: bigint, n: bigint): bigint {
  return modPow(c, L, n);
}
