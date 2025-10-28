/**
 * Relayer SDK Loader
 * Dynamically loads the Zama Relayer SDK from CDN
 */

import { RELAYER_SDK_CDN_URL } from "./constants";

export interface RelayerSDKType {
  initSDK: (options?: any) => Promise<boolean>;
  createInstance: (config: any) => Promise<any>;
  SepoliaConfig: any;
  EthereumConfig: any;
  __initialized__?: boolean;
}

export interface FhevmWindow extends Window {
  relayerSDK: RelayerSDKType;
}

/**
 * Check if window has valid relayerSDK object
 */
export function isRelayerSDKLoaded(win: Window = window): win is FhevmWindow {
  if (typeof win === "undefined" || !win) {
    return false;
  }
  
  if (!("relayerSDK" in win)) {
    return false;
  }
  
  const sdk = (win as any).relayerSDK;
  
  if (!sdk || typeof sdk !== "object") {
    return false;
  }
  
  // Validate required methods and properties
  if (typeof sdk.initSDK !== "function") {
    return false;
  }
  
  if (typeof sdk.createInstance !== "function") {
    return false;
  }
  
  if (!sdk.SepoliaConfig || typeof sdk.SepoliaConfig !== "object") {
    return false;
  }
  
  return true;
}

/**
 * Load Relayer SDK from CDN
 */
export async function loadRelayerSDK(): Promise<void> {
  // Server-side rendering check
  if (typeof window === "undefined") {
    throw new Error("loadRelayerSDK can only be used in browser environment");
  }
  
  // Already loaded
  if (isRelayerSDKLoaded(window)) {
    console.log("[FHEVM] Relayer SDK already loaded");
    return;
  }
  
  // Check if script is already in DOM
  const existingScript = document.querySelector(
    `script[src="${RELAYER_SDK_CDN_URL}"]`
  );
  
  if (existingScript) {
    // Wait for it to load
    return new Promise((resolve, reject) => {
      const checkInterval = setInterval(() => {
        if (isRelayerSDKLoaded(window)) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);
      
      setTimeout(() => {
        clearInterval(checkInterval);
        if (!isRelayerSDKLoaded(window)) {
          reject(new Error("Relayer SDK script loaded but window.relayerSDK is invalid"));
        }
      }, 10000);
    });
  }
  
  // Load SDK script
  return new Promise((resolve, reject) => {
    console.log("[FHEVM] Loading Relayer SDK from CDN...");
    
    const script = document.createElement("script");
    script.src = RELAYER_SDK_CDN_URL;
    script.type = "text/javascript";
    script.async = true;
    
    script.onload = () => {
      if (!isRelayerSDKLoaded(window)) {
        reject(new Error("Relayer SDK loaded but window.relayerSDK is invalid"));
        return;
      }
      console.log("[FHEVM] Relayer SDK loaded successfully");
      resolve();
    };
    
    script.onerror = () => {
      reject(new Error(`Failed to load Relayer SDK from ${RELAYER_SDK_CDN_URL}`));
    };
    
    document.head.appendChild(script);
  });
}

/**
 * Initialize Relayer SDK
 */
export async function initRelayerSDK(options?: any): Promise<boolean> {
  if (!isRelayerSDKLoaded(window)) {
    throw new Error("Relayer SDK not loaded. Call loadRelayerSDK() first.");
  }
  
  const sdk = (window as FhevmWindow).relayerSDK;
  
  // Already initialized
  if (sdk.__initialized__) {
    console.log("[FHEVM] Relayer SDK already initialized");
    return true;
  }
  
  console.log("[FHEVM] Initializing Relayer SDK...");
  const result = await sdk.initSDK(options);
  
  if (result) {
    sdk.__initialized__ = true;
    console.log("[FHEVM] Relayer SDK initialized");
  } else {
    throw new Error("Relayer SDK initialization failed");
  }
  
  return result;
}

