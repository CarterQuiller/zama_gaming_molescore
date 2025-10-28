/**
 * FHEVM Type Definitions
 */

import type { Eip1193Provider } from "ethers";

export interface FhevmInstance {
  encrypt: (value: number | bigint, type: string) => Promise<EncryptedInput>;
  decrypt: (handle: bigint) => Promise<number | bigint | boolean>;
  createEncryptedInput: (contractAddress: string, userAddress: string) => EncryptedInputBuilder;
  getPublicKey: () => Promise<string>;
  generateKeypair: () => { publicKey: string; privateKey: string };
  createEIP712: (
    publicKey: string,
    contractAddresses: string[],
    startTimestamp: number,
    durationDays: number
  ) => EIP712Type;
  userDecrypt: (
    handleContractPairs: Array<{ handle: string; contractAddress: string }>,
    privateKey: string,
    publicKey: string,
    signature: string,
    contractAddresses: string[],
    userAddress: string,
    startTimestamp: number,
    durationDays: number
  ) => Promise<Record<string, number | bigint | boolean>>;
}

export interface EncryptedInput {
  handles: bigint[];
  inputProof: string;
}

export interface EncryptedInputBuilder {
  add8: (value: number) => EncryptedInputBuilder;
  add16: (value: number) => EncryptedInputBuilder;
  add32: (value: number) => EncryptedInputBuilder;
  add64: (value: bigint) => EncryptedInputBuilder;
  add128: (value: bigint) => EncryptedInputBuilder;
  addBool: (value: boolean) => EncryptedInputBuilder;
  addAddress: (value: string) => EncryptedInputBuilder;
  encrypt: () => Promise<EncryptedInput>;
}

export interface DecryptionSignatureData {
  signature: string;
  publicKey: string;
}

export interface FhevmConfig {
  networkUrl?: string;
  chainId: number;
  gatewayUrl?: string;
  publicKey?: string;
}

export interface CreateFhevmInstanceParams {
  provider: Eip1193Provider;
  chainId: number;
  contractAddress?: string;
}

export type FhevmMode = "mock" | "relayer";

export type EIP712Type = {
  domain: {
    chainId: number;
    name: string;
    verifyingContract: `0x${string}`;
    version: string;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  message: any;
  primaryType: string;
  types: {
    [key: string]: {
      name: string;
      type: string;
    }[];
  };
};

export type FhevmDecryptionSignatureType = {
  publicKey: string;
  privateKey: string;
  signature: string;
  startTimestamp: number; // Unix timestamp in seconds
  durationDays: number;
  userAddress: `0x${string}`;
  contractAddresses: `0x${string}`[];
  eip712: EIP712Type;
};

