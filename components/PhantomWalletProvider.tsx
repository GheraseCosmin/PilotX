"use client";

import { PublicKey, Transaction, VersionedTransaction } from "@solana/web3.js";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

interface PhantomWallet {
  connect: (options?: {
    onlyIfTrusted?: boolean;
  }) => Promise<{ publicKey: PublicKey }>;
  disconnect: () => Promise<void>;
  signTransaction<T extends Transaction | VersionedTransaction>(
    transaction: T
  ): Promise<T>;
  signAllTransactions<T extends Transaction | VersionedTransaction>(
    transactions: T[]
  ): Promise<T[]>;
  signMessage: (message: Uint8Array) => Promise<{ signature: Uint8Array }>;
  signAndSendTransaction: (
    transaction: Transaction | VersionedTransaction
  ) => Promise<{ signature: string }>;
  publicKey: PublicKey | null;
  isConnected: boolean;
  on: (event: string, callback: (publicKey?: PublicKey | null) => void) => void;
  off: (
    event: string,
    callback: (publicKey?: PublicKey | null) => void
  ) => void;
}

interface PhantomWalletContextType {
  phantom: PhantomWallet | null;
  publicKey: PublicKey | null;
  connected: boolean;
  connecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
}

const PhantomWalletContext = createContext<
  PhantomWalletContextType | undefined
>(undefined);

export function PhantomWalletProvider({ children }: { children: ReactNode }) {
  const [phantom, setPhantom] = useState<PhantomWallet | null>(null);
  const [publicKey, setPublicKey] = useState<PublicKey | null>(null);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    const initWallet = async () => {
      try {
        // Check if Phantom extension is installed
        if (
          typeof window !== "undefined" &&
          window.solana &&
          window.solana.isPhantom
        ) {
          const phantomWallet = window.solana;
          setPhantom(phantomWallet);

          // Check if already connected - this is the key fix
          if (phantomWallet.isConnected && phantomWallet.publicKey) {
            console.log("Wallet already connected, restoring connection...");
            setPublicKey(phantomWallet.publicKey);
            setConnected(true);
          } else {
            // Try to connect silently for auto-connect functionality
            try {
              const response = await phantomWallet.connect({
                onlyIfTrusted: true,
              });
              if (response && phantomWallet.publicKey) {
                console.log("Auto-connected to previously trusted wallet");
                setPublicKey(phantomWallet.publicKey);
                setConnected(true);
              }
            } catch {
              // Silent connection failed - user needs to connect manually
              console.log(
                "No previous connection found or user denied auto-connect"
              );
            }
          }

          // Add event listeners for wallet state changes
          const handleConnect = () => {
            console.log("Wallet connected event");
            if (phantomWallet.publicKey) {
              setPublicKey(phantomWallet.publicKey);
              setConnected(true);
            }
          };

          const handleDisconnect = () => {
            console.log("Wallet disconnected event");
            setPublicKey(null);
            setConnected(false);
          };

          const handleAccountChanged = (publicKey?: PublicKey | null) => {
            console.log("Account changed event", publicKey);
            if (publicKey) {
              setPublicKey(publicKey);
              setConnected(true);
            } else {
              setPublicKey(null);
              setConnected(false);
            }
          };

          // Listen for wallet events
          phantomWallet.on("connect", handleConnect);
          phantomWallet.on("disconnect", handleDisconnect);
          phantomWallet.on("accountChanged", handleAccountChanged);

          // Cleanup function
          return () => {
            phantomWallet.off("connect", handleConnect);
            phantomWallet.off("disconnect", handleDisconnect);
            phantomWallet.off("accountChanged", handleAccountChanged);
          };
        } else {
          console.log(
            "Phantom wallet not found. Please install the Phantom browser extension."
          );
        }
      } catch (error) {
        console.error("Error initializing Phantom wallet:", error);
      }
    };

    const cleanup = initWallet();

    // Return cleanup function if it exists
    return () => {
      if (cleanup && typeof cleanup.then === "function") {
        cleanup.then((cleanupFn) => {
          if (typeof cleanupFn === "function") {
            cleanupFn();
          }
        });
      }
    };
  }, []);

  const connect = async () => {
    if (!phantom) {
      alert(
        "Phantom wallet not found. Please install the Phantom browser extension."
      );
      return;
    }

    try {
      setConnecting(true);
      const response = await phantom.connect();

      if (response && phantom.publicKey) {
        setPublicKey(phantom.publicKey);
        setConnected(true);
        console.log(
          "Successfully connected to wallet:",
          phantom.publicKey.toString()
        );
      }
    } catch (error) {
      console.error("Error connecting to Phantom wallet:", error);
      if (error instanceof Error) {
        alert(`Failed to connect: ${error.message}`);
      }
    } finally {
      setConnecting(false);
    }
  };

  const disconnect = async () => {
    if (!phantom) return;

    try {
      await phantom.disconnect();
      setPublicKey(null);
      setConnected(false);
      console.log("Wallet disconnected successfully");
    } catch (error) {
      console.error("Error disconnecting from Phantom wallet:", error);
    }
  };

  return (
    <PhantomWalletContext.Provider
      value={{
        phantom,
        publicKey,
        connected,
        connecting,
        connect,
        disconnect,
      }}
    >
      {children}
    </PhantomWalletContext.Provider>
  );
}

export function usePhantomWallet() {
  const context = useContext(PhantomWalletContext);
  if (context === undefined) {
    throw new Error(
      "usePhantomWallet must be used within a PhantomWalletProvider"
    );
  }
  return context;
}

// Type declaration for window.solana
declare global {
  interface Window {
    solana?: PhantomWallet & {
      isPhantom?: boolean;
    };
  }
}
