/**
 * FHEVM Hook - Simplified for MoleScore
 */

import { useEffect, useState, useCallback } from "react";
import { BrowserProvider, type Eip1193Provider } from "ethers";
import { createFhevmInstance } from "./fhevm";
import type { FhevmInstance, FhevmMode } from "./fhevmTypes";

export interface UseFhevmResult {
  instance: FhevmInstance | undefined;
  mode: FhevmMode | undefined;
  isLoading: boolean;
  error: Error | undefined;
  refresh: () => void;
}

export function useFhevm(
  provider: BrowserProvider | null,
  chainId: number | null
): UseFhevmResult {
  const [instance, setInstance] = useState<FhevmInstance | undefined>(undefined);
  const [mode, setMode] = useState<FhevmMode | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | undefined>(undefined);
  const [refreshCount, setRefreshCount] = useState(0);

  const refresh = useCallback(() => {
    setRefreshCount(prev => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const initializeFhevm = async () => {
      if (!provider || !chainId) {
        setInstance(undefined);
        setMode(undefined);
        setError(undefined);
        return;
      }

      try {
        setIsLoading(true);
        setError(undefined);

        console.log("[useFhevm] Initializing FHEVM for chainId:", chainId);

        // Get Eip1193Provider from BrowserProvider
        const network = await provider.getNetwork();
        const rpcUrl = (provider as any)._getConnection?.().url || "http://127.0.0.1:8545";

        // Check for local metadata if localhost
        let metadata: any = undefined;
        if (chainId === 31337) {
          try {
            // Use Next.js API route to get metadata
            const response = await fetch("/api/metadata");
            if (response.ok) {
              metadata = await response.json();
              
              // Check if it's an error response
              if (metadata.error) {
                console.warn("[useFhevm] Metadata API returned error:", metadata.error);
                metadata = undefined;
              } else {
                console.log("[useFhevm] Loaded local metadata:", metadata);
              }
            } else {
              console.warn("[useFhevm] Failed to fetch metadata:", response.statusText);
            }
          } catch (err) {
            console.warn("[useFhevm] Could not load local metadata:", err);
          }
        }

        // Create FHEVM instance
        const result = await createFhevmInstance({
          provider: (provider as any).provider as Eip1193Provider,
          chainId,
          rpcUrl,
          metadata,
        });

        if (cancelled) return;

        setInstance(result.instance);
        setMode(result.mode);
        setIsLoading(false);
        
        console.log("[useFhevm] FHEVM initialized successfully, mode:", result.mode);
      } catch (err: any) {
        if (cancelled) return;
        
        console.error("[useFhevm] Failed to initialize FHEVM:", err);
        setError(err);
        setInstance(undefined);
        setMode(undefined);
        setIsLoading(false);
      }
    };

    initializeFhevm();

    return () => {
      cancelled = true;
    };
  }, [provider, chainId, refreshCount]);

  return {
    instance,
    mode,
    isLoading,
    error,
    refresh,
  };
}

