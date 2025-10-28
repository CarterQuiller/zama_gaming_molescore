/**
 * FHEVM Constants
 * Network configurations and SDK URLs
 */

export const RELAYER_SDK_CDN_URL =
  "https://cdn.zama.ai/relayer-sdk-js/0.3.0/relayer-sdk-js.umd.cjs";

export const NETWORK_CONFIGS = {
  localhost: {
    chainId: 31337,
    name: "Localhost",
    rpcUrl: "http://localhost:8545",
  },
  sepolia: {
    chainId: 11155111,
    name: "Sepolia Testnet",
    rpcUrl: "https://sepolia.infura.io/v3/",
  },
} as const;

export type NetworkName = keyof typeof NETWORK_CONFIGS;

export const FHEVM_TYPES = {
  euint8: 0,
  euint16: 1,
  euint32: 2,
  euint64: 3,
  euint128: 4,
  euint256: 5,
  ebool: 7,
  eaddress: 9,
} as const;

export type FhevmTypeValue = typeof FHEVM_TYPES[keyof typeof FHEVM_TYPES];

