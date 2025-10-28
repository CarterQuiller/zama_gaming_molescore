/**
 * FHEVM Instance Management
 * Handles both Mock (local) and Relayer (testnet/mainnet) modes
 */

import type { Eip1193Provider } from "ethers";
import type { FhevmInstance, FhevmMode } from "./fhevmTypes";
import { loadRelayerSDK, initRelayerSDK, isRelayerSDKLoaded, type FhevmWindow } from "./loader";

export interface FhevmMetadata {
  ACLAddress: `0x${string}`;
  InputVerifierAddress: `0x${string}`;
  CoprocessorAddress: `0x${string}`;
}

export interface CreateInstanceParams {
  provider: Eip1193Provider;
  chainId: number;
  rpcUrl: string;
  metadata?: FhevmMetadata;
}

/**
 * Create FHEVM instance with automatic mode detection
 * - chainId 31337 + metadata → Mock mode
 * - Other chains → Relayer mode
 */
export async function createFhevmInstance(
  params: CreateInstanceParams
): Promise<{ instance: FhevmInstance; mode: FhevmMode }> {
  const { provider, chainId, rpcUrl, metadata } = params;
  
  // Check if local network with mock metadata
  const isMockMode = chainId === 31337 && metadata;
  
  if (isMockMode && metadata) {
    console.log("[FHEVM] Creating Mock instance for local development");
    return await createMockInstance(chainId, rpcUrl, metadata);
  } else {
    console.log(`[FHEVM] Creating Relayer instance for chainId ${chainId}`);
    return await createRelayerInstance(provider, chainId);
  }
}

/**
 * Create Mock instance (for local development)
 * Dynamically imports @fhevm/mock-utils to avoid bundling in production
 */
async function createMockInstance(
  chainId: number,
  rpcUrl: string,
  metadata: FhevmMetadata
): Promise<{ instance: FhevmInstance; mode: "mock" }> {
  console.log("[FHEVM] Loading Mock utilities...");
  
  try {
    // Dynamic import to avoid bundling in production
    const { fhevmMockCreateInstance } = await import("./mock/fhevmMock");
    
    const instance = await fhevmMockCreateInstance({
      rpcUrl,
      chainId,
      metadata,
    });
    
    console.log("[FHEVM] Mock instance created successfully");
    return { instance, mode: "mock" };
  } catch (error) {
    console.error("[FHEVM] Failed to create Mock instance:", error);
    throw new Error("Failed to create FHEVM Mock instance. Make sure @fhevm/mock-utils is installed.");
  }
}

/**
 * Create Relayer instance (for testnet/mainnet)
 * Uses Zama Relayer SDK loaded from CDN
 */
async function createRelayerInstance(
  provider: Eip1193Provider,
  chainId: number
): Promise<{ instance: FhevmInstance; mode: "relayer" }> {
  // Load SDK if not already loaded
  if (!isRelayerSDKLoaded()) {
    console.log("[FHEVM] Relayer SDK not loaded, loading from CDN...");
    await loadRelayerSDK();
  }
  
  // Initialize SDK if not already initialized
  const win = window as unknown as FhevmWindow;
  if (!win.relayerSDK?.__initialized__) {
    console.log("[FHEVM] Initializing Relayer SDK...");
    await initRelayerSDK();
  }
  
  // Get network config
  const config = getNetworkConfig(chainId);
  
  console.log(`[FHEVM] Creating instance with config:`, config);
  
  // Create instance using Relayer SDK
  const instance = await win.relayerSDK.createInstance({
    ...config,
    provider,
  });
  
  console.log("[FHEVM] Relayer instance created successfully");
  return { instance, mode: "relayer" };
}

/**
 * Get network configuration for Relayer
 */
function getNetworkConfig(chainId: number): any {
  if (typeof window === "undefined") {
    throw new Error("getNetworkConfig can only be used in browser");
  }
  
  const win = window as unknown as FhevmWindow;
  
  // Sepolia
  if (chainId === 11155111) {
    if (!win.relayerSDK?.SepoliaConfig) {
      throw new Error("SepoliaConfig not available in Relayer SDK");
    }
    return win.relayerSDK.SepoliaConfig;
  }
  
  // Ethereum mainnet
  if (chainId === 1) {
    if (!win.relayerSDK?.EthereumConfig) {
      throw new Error("EthereumConfig not available in Relayer SDK");
    }
    return win.relayerSDK.EthereumConfig;
  }
  
  throw new Error(`Unsupported chainId: ${chainId}. Only Sepolia (11155111) and Ethereum (1) are supported.`);
}

/**
 * Helper to check if running in Mock mode
 */
export function isMockMode(chainId: number): boolean {
  return chainId === 31337;
}

