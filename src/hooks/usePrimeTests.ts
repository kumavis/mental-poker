import { useState, useEffect } from "react";
import type { PrimeTestResult, PrimeTestType } from "../workers/primeWorker";

export interface TestStatus {
  isPrime: boolean | null;
  timeMs: number | null;
  status: "pending" | "running" | "completed" | "timeout" | "error";
  factor?: string; // BigInt as string, only present for trial division if composite
}

export interface PrimeTestResults {
  trialDivision: TestStatus;
  millerRabin: TestStatus;
  fermat: TestStatus;
  anyPrime: boolean;
}

const TIMEOUT_MS = 5000; // 5 second timeout

export function usePrimeTests(n: bigint): PrimeTestResults {
  const [trialDivisionResult, setTrialDivisionResult] = useState<TestStatus>({
    isPrime: null,
    timeMs: null,
    status: "pending",
  });
  const [millerRabinResult, setMillerRabinResult] = useState<TestStatus>({
    isPrime: null,
    timeMs: null,
    status: "pending",
  });
  const [fermatResult, setFermatResult] = useState<TestStatus>({
    isPrime: null,
    timeMs: null,
    status: "pending",
  });

  useEffect(() => {
    // Reset all results when n changes
    setTrialDivisionResult({
      isPrime: null,
      timeMs: null,
      status: "pending",
    });
    setMillerRabinResult({
      isPrime: null,
      timeMs: null,
      status: "pending",
    });
    setFermatResult({
      isPrime: null,
      timeMs: null,
      status: "pending",
    });

    // Track workers and timeouts for cleanup
    const workers: Worker[] = [];
    const timeouts: number[] = [];

    const runTest = (
      testType: PrimeTestType,
      setResult: (result: TestStatus) => void,
    ) => {
      setResult({ isPrime: null, timeMs: null, status: "running" });

      const worker = new Worker(
        new URL("../workers/primeWorker.ts", import.meta.url),
        { type: "module" },
      );
      workers.push(worker);

      const timeout = setTimeout(() => {
        worker.terminate();
        setResult({ isPrime: null, timeMs: TIMEOUT_MS, status: "timeout" });
      }, TIMEOUT_MS);
      timeouts.push(timeout);

      worker.onmessage = (e: MessageEvent<PrimeTestResult>) => {
        clearTimeout(timeout);
        worker.terminate();
        setResult({
          isPrime: e.data.isPrime,
          timeMs: e.data.timeMs,
          status: "completed",
          ...(e.data.factor && { factor: e.data.factor }),
        });
      };

      worker.onerror = () => {
        clearTimeout(timeout);
        worker.terminate();
        setResult({ isPrime: null, timeMs: null, status: "error" });
      };

      worker.postMessage({ n: n.toString(), testType });
    };

    // Run all three tests in parallel
    runTest("trial-division", setTrialDivisionResult);
    runTest("miller-rabin", setMillerRabinResult);
    runTest("fermat", setFermatResult);

    // Cleanup function: terminate all workers and clear timeouts
    return () => {
      workers.forEach((worker) => worker.terminate());
      timeouts.forEach((timeout) => clearTimeout(timeout));
    };
  }, [n]);

  // Determine if n is prime based on any successful test
  const anyPrime =
    millerRabinResult.isPrime === true ||
    fermatResult.isPrime === true ||
    trialDivisionResult.isPrime === true;

  return {
    trialDivision: trialDivisionResult,
    millerRabin: millerRabinResult,
    fermat: fermatResult,
    anyPrime,
  };
}
