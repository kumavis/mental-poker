/**
 * Check if a bigint is prime using trial division and optionally return a factor
 * @param n - The bigint number to check
 * @returns object with isPrime boolean and optional factor
 */
export function isPrimeWithFactor(n: bigint): {
  isPrime: boolean;
  factor?: bigint;
} {
  // Handle edge cases
  if (n <= 1n) return { isPrime: false };
  if (n <= 3n) return { isPrime: true };
  if (n % 2n === 0n) return { isPrime: false, factor: 2n };
  if (n % 3n === 0n) return { isPrime: false, factor: 3n };

  // Check for divisors up to sqrt(n)
  // All primes > 3 are of the form 6k ± 1
  for (let i = 5n; i * i <= n; i += 6n) {
    if (n % i === 0n) {
      return { isPrime: false, factor: i };
    }
    if (n % (i + 2n) === 0n) {
      return { isPrime: false, factor: i + 2n };
    }
  }

  return { isPrime: true };
}

/**
 * Check if a bigint is prime using trial division
 * @param n - The bigint number to check
 * @returns true if n is prime, false otherwise
 */
export function isPrime(n: bigint): boolean {
  return isPrimeWithFactor(n).isPrime;
}

/**
 * Miller-Rabin primality test (probabilistic)
 * @param n - The bigint number to check
 * @param k - Number of rounds (higher = more accurate, default 40)
 * @returns true if n is probably prime, false if definitely composite
 */
export function millerRabin(n: bigint, k: number = 40): boolean {
  if (n <= 1n) return false;
  if (n <= 3n) return true;
  if (n % 2n === 0n) return false;

  // Write n-1 as 2^r * d
  let d = n - 1n;
  let r = 0n;
  while (d % 2n === 0n) {
    d /= 2n;
    r++;
  }

  // Witness loop
  witnessLoop: for (let i = 0; i < k; i++) {
    // Pick a random witness a in range [2, n-2]
    const a = randomBigInt(2n, n - 2n, BigInt(i));
    let x = modPow(a, d, n);

    if (x === 1n || x === n - 1n) {
      continue;
    }

    for (let j = 0n; j < r - 1n; j++) {
      x = modPow(x, 2n, n);
      if (x === n - 1n) {
        continue witnessLoop;
      }
    }

    return false;
  }

  return true;
}

/**
 * Fermat primality test (probabilistic)
 * @param n - The bigint number to check
 * @param k - Number of rounds (higher = more accurate, default 20)
 * @returns true if n is probably prime, false if definitely composite
 */
export function fermatTest(n: bigint, k: number = 20): boolean {
  if (n <= 1n) return false;
  if (n <= 3n) return true;
  if (n % 2n === 0n) return false;

  for (let i = 0; i < k; i++) {
    // Pick a random base a in range [2, n-2]
    const a = randomBigInt(2n, n - 2n, BigInt(i));

    // Check if a^(n-1) ≡ 1 (mod n)
    if (modPow(a, n - 1n, n) !== 1n) {
      return false;
    }
  }

  return true;
}

/**
 * Generate a deterministic "random" bigint in range [min, max]
 * Uses seed for determinism
 */
function randomBigInt(min: bigint, max: bigint, seed: bigint): bigint {
  const range = max - min + 1n;
  const a = 1664525n;
  const c = 1013904223n;
  const m = 2n ** 32n;

  // Simple LCG
  const rand = (a * seed + c) % m;
  return min + (rand % range);
}

export function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  if (mod === 1n) return 0n;

  let result = 1n;
  base = base % mod;

  while (exp > 0n) {
    if (exp % 2n === 1n) result = (result * base) % mod;
    base = (base * base) % mod;
    exp /= 2n;
  }

  return result;
}

// Compute greatest common divisor (GCD)
export function gcd(a: bigint, b: bigint): bigint {
  while (b !== 0n) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

// Compute modular inverse of a modulo m using Extended Euclidean Algorithm
export function modInverse(a: bigint, m: bigint): bigint | null {
  const m0 = m;
  let x0 = 0n;
  let x1 = 1n;

  if (m === 1n) return null;

  a = ((a % m) + m) % m; // ensure a is positive mod m

  while (a > 1n) {
    const q = a / m;
    const t = m;

    // Update m and a
    m = a % m;
    a = t;

    // Update x0 and x1
    const tmp = x0;
    x0 = x1 - q * x0;
    x1 = tmp;
  }

  // Make x1 positive
  if (x1 < 0n) x1 += m0;

  return x1;
}
