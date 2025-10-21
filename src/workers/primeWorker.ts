import { isPrimeWithFactor, millerRabin, fermatTest } from "../util/math";

export type PrimeTestType = "trial-division" | "miller-rabin" | "fermat";

export interface PrimeTestMessage {
  n: string; // BigInt as string
  testType: PrimeTestType;
}

export interface PrimeTestResult {
  testType: PrimeTestType;
  isPrime: boolean;
  timeMs: number;
  factor?: string; // BigInt as string, only present if composite
}

self.onmessage = (e: MessageEvent<PrimeTestMessage>) => {
  const { n, testType } = e.data;
  const nBigInt = BigInt(n);

  const startTime = performance.now();
  let result: boolean;
  let factor: bigint | undefined;

  try {
    switch (testType) {
      case "trial-division": {
        const primeResult = isPrimeWithFactor(nBigInt);
        result = primeResult.isPrime;
        factor = primeResult.factor;
        break;
      }
      case "miller-rabin":
        result = millerRabin(nBigInt);
        break;
      case "fermat":
        result = fermatTest(nBigInt);
        break;
      default:
        throw new Error(`Unknown test type: ${testType}`);
    }

    const endTime = performance.now();
    const timeMs = endTime - startTime;

    const response: PrimeTestResult = {
      testType,
      isPrime: result,
      timeMs,
      ...(factor && { factor: factor.toString() }),
    };

    self.postMessage(response);
  } catch (error) {
    // If there's an error, post it back
    self.postMessage({
      testType,
      isPrime: false,
      timeMs: -1,
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
