#!/usr/bin/env node

/**
 * Check if Hardhat node is running
 * Used by dev:mock script to ensure local node is available
 */

import { existsSync, readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PROJECT_ROOT = join(__dirname, "..");
const CONTRACT_ROOT = join(PROJECT_ROOT, "..", "fhevm-hardhat-template");
const LOCALHOST_DEPLOYMENT = join(CONTRACT_ROOT, "deployments", "localhost");

console.log("🔍 Checking for local Hardhat node...\n");

// Check if localhost deployments exist
if (!existsSync(LOCALHOST_DEPLOYMENT)) {
  console.error("❌ Error: Local deployments not found!");
  console.error("\nPlease start Hardhat node and deploy contracts:\n");
  console.error("  Terminal 1:");
  console.error("    cd fhevm-hardhat-template");
  console.error("    npx hardhat node\n");
  console.error("  Terminal 2:");
  console.error("    cd fhevm-hardhat-template");
  console.error("    npx hardhat deploy --network localhost\n");
  process.exit(1);
}

// Check if metadata file exists (required for Mock)
const metadataPath = join(CONTRACT_ROOT, "fhevmTemp", "precompiled-fhevm-core-contracts-addresses.json");

if (!existsSync(metadataPath)) {
  console.error("❌ Error: FHEVM metadata not found!");
  console.error(`\nExpected metadata at: ${metadataPath}\n`);
  console.error("Make sure Hardhat node is running with FHEVM support.\n");
  process.exit(1);
}

// Validate metadata structure
try {
  const metadata = JSON.parse(readFileSync(metadataPath, "utf-8"));
  
  const requiredFields = ["ACLAddress", "InputVerifierAddress", "CoprocessorAddress"];
  const missingFields = requiredFields.filter(field => !metadata[field]);
  
  if (missingFields.length > 0) {
    console.error("❌ Error: Invalid metadata!");
    console.error(`Missing fields: ${missingFields.join(", ")}\n`);
    process.exit(1);
  }
  
  console.log("✅ Hardhat node is running");
  console.log("✅ FHEVM metadata found");
  console.log("\nMetadata:");
  console.log(`   ACL Address: ${metadata.ACLAddress}`);
  console.log(`   InputVerifier: ${metadata.InputVerifierAddress}`);
  console.log(`   Coprocessor: ${metadata.CoprocessorAddress}\n`);
  
} catch (error) {
  console.error("❌ Error: Failed to parse metadata!");
  console.error(error.message);
  console.error();
  process.exit(1);
}

// Try to connect to localhost:8545
console.log("🔌 Testing connection to http://localhost:8545...");

try {
  const response = await fetch("http://localhost:8545", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "eth_chainId",
      params: [],
      id: 1,
    }),
  });
  
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  
  const data = await response.json();
  const chainId = parseInt(data.result, 16);
  
  if (chainId !== 31337) {
    console.error(`❌ Error: Unexpected chainId: ${chainId} (expected 31337)\n`);
    process.exit(1);
  }
  
  console.log(`✅ Connected to local node (chainId: ${chainId})\n`);
  console.log("🎮 Ready to start development with Mock mode!\n");
  
} catch (error) {
  console.error("❌ Error: Cannot connect to http://localhost:8545");
  console.error(`   ${error.message}\n`);
  console.error("Please ensure Hardhat node is running:\n");
  console.error("  cd fhevm-hardhat-template");
  console.error("  npx hardhat node\n");
  process.exit(1);
}

