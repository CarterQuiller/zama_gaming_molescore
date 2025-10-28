/**
 * FHEVM Mock Instance Creation
 * 
 * WARNING: This file is dynamically imported to avoid bundling @fhevm/mock-utils
 * in production builds. It should only be loaded when running against local hardhat node.
 */

import { JsonRpcProvider } from "ethers";
import { MockFhevmInstance } from "@fhevm/mock-utils";
import type { FhevmInstance } from "../fhevmTypes";
import type { FhevmMetadata } from "../fhevm";

export async function fhevmMockCreateInstance(parameters: {
  rpcUrl: string;
  chainId: number;
  metadata: FhevmMetadata;
}): Promise<FhevmInstance> {
  console.log("[FHEVM Mock] Creating mock instance with parameters:", parameters);
  console.log("[FHEVM Mock] Metadata:", parameters.metadata);
  console.log("[FHEVM Mock] CoprocessorAddress:", parameters.metadata.CoprocessorAddress);
  
  const provider = new JsonRpcProvider(parameters.rpcUrl);
  
  // Create mock instance with hardcoded addresses from reference implementation
  // NOTE: Mock utilities expect specific contract addresses, not the actual deployed ones
  const config = {
    aclContractAddress: "0x50157CFfD6bBFA2DECe204a89ec419c23ef5755D",
    chainId: parameters.chainId,
    gatewayChainId: 55815,
    inputVerifierContractAddress: "0x901F8942346f7AB3a01F6D7613119Bca447Bb030",
    kmsContractAddress: "0x1364cBBf2cDF5032C47d8226a6f6FBD2AFCDacAC",
    verifyingContractAddressDecryption: "0x5ffdaAB0373E62E2ea2944776209aEf29E631A64",
    verifyingContractAddressInputVerification: "0x812b06e1CDCE800494b79fFE4f925A504a9A9810",
  };
  
  console.log("[FHEVM Mock] Mock config:", config);
  console.log("[FHEVM Mock] kmsContractAddress type:", typeof config.kmsContractAddress);
  
  const instance = await MockFhevmInstance.create(provider, provider, config);
  
  console.log("[FHEVM Mock] Mock instance created successfully");
  return instance as unknown as FhevmInstance;
}

