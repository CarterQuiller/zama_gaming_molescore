/**
 * Navigation Component with Wallet Connection
 */

"use client";

import { useWallet } from "@/hooks/wallet/useWallet";

export function Navigation() {
  const { address, chainId, isConnected, isConnecting, connect, disconnect } = useWallet();

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const getChainName = (id: number) => {
    switch (id) {
      case 31337:
        return "Localhost";
      case 11155111:
        return "Sepolia";
      case 1:
        return "Ethereum";
      default:
        return `Chain ${id}`;
    }
  };

  return (
    <nav className="glass dark:glass-dark border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="text-3xl">🎮</div>
            <div>
              <h1 className="text-xl font-bold text-primary">
                Encrypted MoleScore
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Privacy-Preserving Gaming on FHEVM
              </p>
            </div>
          </div>

          {/* Wallet Connection */}
          <div className="flex items-center gap-4">
            {isConnected && chainId && (
              <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg bg-purple-100 dark:bg-purple-900/20 text-sm">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-purple-900 dark:text-purple-300 font-medium">
                  {getChainName(chainId)}
                </span>
              </div>
            )}

            {!isConnected ? (
              <button
                onClick={connect}
                disabled={isConnecting}
                className="px-6 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              >
                {isConnecting ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Connecting...
                  </span>
                ) : (
                  "Connect Wallet"
                )}
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <div className="hidden sm:block px-4 py-2 rounded-lg bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 border border-purple-200 dark:border-purple-700">
                  <p className="text-sm font-mono text-purple-900 dark:text-purple-300">
                    {formatAddress(address!)}
                  </p>
                </div>
                <button
                  onClick={disconnect}
                  className="px-4 py-2 border-2 border-purple-300 dark:border-purple-700 text-purple-700 dark:text-purple-300 rounded-lg font-medium hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
                >
                  Disconnect
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

