/**
 * API Route: Get FHEVM Metadata
 * Serves the precompiled FHEVM core contracts addresses
 */

import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

export async function GET() {
  try {
    // Path to metadata file in fhevm-hardhat-template
    const metadataPath = join(
      process.cwd(),
      '..',
      'fhevm-hardhat-template',
      'fhevmTemp',
      'precompiled-fhevm-core-contracts-addresses.json'
    );

    // Check if file exists
    if (!existsSync(metadataPath)) {
      return NextResponse.json(
        { error: 'Metadata file not found. Make sure Hardhat node is running.' },
        { status: 404 }
      );
    }

    // Read and parse metadata
    const metadata = JSON.parse(readFileSync(metadataPath, 'utf-8'));

    return NextResponse.json(metadata);
  } catch (error: any) {
    console.error('[API] Failed to read metadata:', error);
    return NextResponse.json(
      { error: 'Failed to read metadata file', details: error.message },
      { status: 500 }
    );
  }
}

