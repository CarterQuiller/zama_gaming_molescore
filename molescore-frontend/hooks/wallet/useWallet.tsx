/**
 * Wallet Connection Hook with Persistence
 */

import { useState, useEffect, useCallback } from "react";
import { BrowserProvider, type Eip1193Provider } from "ethers";
import { get, set, del } from "@/lib/storage";

export interface WalletState {
  address: string | null;
  chainId: number | null;
  provider: BrowserProvider | null;
  isConnected: boolean;
  isConnecting: boolean;
  error: string | null;
}

const STORAGE_KEYS = {
  CONNECTED: "wallet.connected",
  LAST_ADDRESS: "wallet.lastAddress",
  LAST_CHAIN_ID: "wallet.lastChainId",
} as const;

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    address: null,
    chainId: null,
    provider: null,
    isConnected: false,
    isConnecting: false,
    error: null,
  });

  /**
   * Connect wallet
   */
  const connect = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isConnecting: true, error: null }));

      if (typeof window === "undefined" || !window.ethereum) {
        throw new Error("Please install MetaMask!");
      }

      const ethereum = window.ethereum as Eip1193Provider;
      const provider = new BrowserProvider(ethereum);

      // Request accounts
      const accounts = await ethereum.request({
        method: "eth_requestAccounts",
      }) as string[];

      if (!accounts || accounts.length === 0) {
        throw new Error("No accounts found");
      }

      const address = accounts[0];
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);

      // Persist connection
      await set(STORAGE_KEYS.CONNECTED, "true");
      await set(STORAGE_KEYS.LAST_ADDRESS, address);
      await set(STORAGE_KEYS.LAST_CHAIN_ID, chainId.toString());

      setState({
        address,
        chainId,
        provider,
        isConnected: true,
        isConnecting: false,
        error: null,
      });

      console.log("[Wallet] Connected:", address, "Chain:", chainId);
    } catch (error: any) {
      console.error("[Wallet] Connection failed:", error);
      setState(prev => ({
        ...prev,
        isConnecting: false,
        error: error.message || "Failed to connect wallet",
      }));
    }
  }, []);

  /**
   * Disconnect wallet
   */
  const disconnect = useCallback(async () => {
    // Clear persisted state
    await del(STORAGE_KEYS.CONNECTED);
    await del(STORAGE_KEYS.LAST_ADDRESS);
    await del(STORAGE_KEYS.LAST_CHAIN_ID);

    setState({
      address: null,
      chainId: null,
      provider: null,
      isConnected: false,
      isConnecting: false,
      error: null,
    });

    console.log("[Wallet] Disconnected");
  }, []);

  /**
   * Silent reconnect on page load
   */
  const reconnect = useCallback(async () => {
    try {
      const wasConnected = await get(STORAGE_KEYS.CONNECTED);
      if (wasConnected !== "true") {
        return;
      }

      if (typeof window === "undefined" || !window.ethereum) {
        return;
      }

      const ethereum = window.ethereum as Eip1193Provider;
      const provider = new BrowserProvider(ethereum);

      // Silent check (no popup)
      const accounts = await ethereum.request({
        method: "eth_accounts",
      }) as string[];

      if (!accounts || accounts.length === 0) {
        // Clear stale state
        await disconnect();
        return;
      }

      const address = accounts[0];
      const network = await provider.getNetwork();
      const chainId = Number(network.chainId);

      setState({
        address,
        chainId,
        provider,
        isConnected: true,
        isConnecting: false,
        error: null,
      });

      console.log("[Wallet] Auto-reconnected:", address);
    } catch (error) {
      console.error("[Wallet] Auto-reconnect failed:", error);
      await disconnect();
    }
  }, [disconnect]);

  /**
   * Switch chain
   */
  const switchChain = useCallback(async (targetChainId: number) => {
    try {
      if (!window.ethereum) {
        throw new Error("No wallet found");
      }

      const chainIdHex = `0x${targetChainId.toString(16)}`;
      
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: chainIdHex }],
      });
    } catch (error: any) {
      console.error("[Wallet] Chain switch failed:", error);
      throw error;
    }
  }, []);

  /**
   * Event listeners
   */
  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) {
      return;
    }

    const ethereum = window.ethereum as any;

    const handleAccountsChanged = (accounts: string[]) => {
      console.log("[Wallet] Accounts changed:", accounts);
      
      if (!accounts || accounts.length === 0) {
        disconnect();
      } else {
        setState(prev => ({
          ...prev,
          address: accounts[0],
        }));
        set(STORAGE_KEYS.LAST_ADDRESS, accounts[0]);
      }
    };

    const handleChainChanged = (chainIdHex: string) => {
      const chainId = parseInt(chainIdHex, 16);
      console.log("[Wallet] Chain changed:", chainId);
      
      setState(prev => ({
        ...prev,
        chainId,
      }));
      set(STORAGE_KEYS.LAST_CHAIN_ID, chainId.toString());
      
      // Reload to reinitialize FHEVM with new chain
      window.location.reload();
    };

    const handleDisconnect = () => {
      console.log("[Wallet] Disconnect event");
      disconnect();
    };

    ethereum.on?.("accountsChanged", handleAccountsChanged);
    ethereum.on?.("chainChanged", handleChainChanged);
    ethereum.on?.("disconnect", handleDisconnect);

    return () => {
      ethereum.removeListener?.("accountsChanged", handleAccountsChanged);
      ethereum.removeListener?.("chainChanged", handleChainChanged);
      ethereum.removeListener?.("disconnect", handleDisconnect);
    };
  }, [disconnect]);

  /**
   * Auto-reconnect on mount
   */
  useEffect(() => {
    reconnect();
  }, [reconnect]);

  return {
    ...state,
    connect,
    disconnect,
    switchChain,
  };
}

