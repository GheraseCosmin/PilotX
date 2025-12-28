"use client";

import { createOpenAI } from "@ai-sdk/openai";
import TokenPlugin from "@solana-agent-kit/plugin-token";
import { generateText, tool } from "ai";
import { useMemo, useState } from "react";
import { SolanaAgentKit, createVercelAITools } from "solana-agent-kit";
import { z } from "zod";

import { usePhantomWallet } from "@/components/PhantomWalletProvider";
import { Transaction, VersionedTransaction } from "@solana/web3.js";
import { CoreMessage } from "ai";

// Initialize OpenAI provider
const openai = createOpenAI({
  apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY,
});

// Custom tool to get SPL token price
const getTokenPriceTool = tool({
  description: "Get the current price of an SPL token by its mint address",
  parameters: z.object({
    mintAddress: z.string().describe("The SPL token mint address"),
  }),
  execute: async ({ mintAddress }) => {
    try {
      // Use Jupiter Lite API to get token price
      const response = await fetch(
        `https://lite-api.jup.ag/price/v2?ids=${mintAddress}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.data || !data.data[mintAddress]) {
        // Try alternative: CoinGecko API for well-known tokens
        try {
          const cgResponse = await fetch(
            `https://api.coingecko.com/api/v3/simple/token_price/solana?contract_addresses=${mintAddress}&vs_currencies=usd`
          );

          if (cgResponse.ok) {
            const cgData = await cgResponse.json();
            if (cgData[mintAddress]?.usd) {
              return {
                success: true,
                price: parseFloat(cgData[mintAddress].usd),
                currency: "USD",
                source: "CoinGecko",
                mintAddress,
                type: "coinGeckoPrice",
              };
            }
          }
        } catch (cgError) {
          console.warn("CoinGecko fallback failed:", cgError);
        }

        return {
          success: false,
          error: "Token price not found",
          mintAddress,
        };
      }

      const tokenData = data.data[mintAddress];
      return {
        success: true,
        price: parseFloat(tokenData.price),
        currency: "USD",
        source: "Jupiter",
        mintAddress,
        id: tokenData.id,
        type: tokenData.type,
        timeTaken: data.timeTaken,
      };
    } catch (error) {
      console.error("Error fetching token price:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        mintAddress,
      };
    }
  },
});

// Custom tool to get Jupiter buy link
const getBuyLinkTool = tool({
  description: "Get a Jupiter buy link for an SPL token by its mint address",
  parameters: z.object({
    mintAddress: z.string().describe("The SPL token mint address"),
  }),
  execute: async ({ mintAddress }) => {
    try {
      // Create Jupiter buy link
      const buyLink = `https://jup.ag/tokens/${mintAddress}`;

      return {
        success: true,
        buyLink,
        mintAddress,
        platform: "Jupiter",
        message: "You can buy this token on Jupiter using the provided link",
      };
    } catch (error) {
      console.error("Error generating buy link:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        mintAddress,
      };
    }
  },
});

// Model configuration - Only cheapest OpenAI models
const MODEL_CONFIG = {
  
  // Cheapest option
  gpt35_turbo: {
    model: openai("gpt-3.5-turbo"),
    name: "GPT-3.5 Turbo 💰",
    cost: "$0.0015/1K",
  },

  // Very cheap and fast
  gpt4o_mini: {
    model: openai("gpt-4o-mini"),
    name: "GPT-4o Mini 🚀",
    cost: "$0.00015/1K",
  },

  // Good balance (still cheap)
  gpt4_turbo: {
    model: openai("gpt-4-turbo-preview"),
    name: "GPT-4 Turbo ⚡",
    cost: "$0.01/1K",
  },
};

type ModelKey = keyof typeof MODEL_CONFIG;

export const useAgent = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<CoreMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<ModelKey>("gpt4o_mini"); // Start with cheapest

  const { phantom, publicKey } = usePhantomWallet();

  // Get current model configuration
  const currentModelConfig = MODEL_CONFIG[selectedModel];

  const solanaTools = useMemo(() => {
    if (phantom && publicKey) {
      // Create Solana Agent Kit instance
      const agent = new SolanaAgentKit(
        {
          publicKey: publicKey,
          signTransaction: async <T extends Transaction | VersionedTransaction>(
            tx: T
          ): Promise<T> => {
            console.log("sign transaction");
            if (!phantom) throw new Error("Phantom not initialized.");

            const signedTransaction = await phantom.signTransaction(tx);
            return signedTransaction as T;
          },
          signMessage: async (msg) => {
            console.log("sign message");
            if (!phantom) throw new Error("Phantom not initialized.");

            const signedMessage = await phantom.signMessage(msg);
            return signedMessage.signature;
          },
          sendTransaction: async (tx) => {
            console.log("send transaction");
            if (!phantom) throw new Error("Phantom not initialized.");
            const result = await phantom.signAndSendTransaction(tx);
            return result.signature;
          },
          signAllTransactions: async <
            T extends Transaction | VersionedTransaction
          >(
            txs: T[]
          ): Promise<T[]> => {
            console.log("sign all transaction");
            if (!phantom) throw new Error("Phantom not initialized.");

            const signedTransactions = await phantom.signAllTransactions(txs);
            return signedTransactions as T[];
          },
          signAndSendTransaction: async <
            T extends Transaction | VersionedTransaction
          >(
            tx: T
          ): Promise<{ signature: string }> => {
            console.log("sign and send transaction");
            if (!phantom) throw new Error("Phantom not initialized.");
            const result = await phantom.signAndSendTransaction(tx);
            return { signature: result.signature };
          },
        },
        process.env.NEXT_PUBLIC_RPC_URL as string,
        {
          HELIUS_API_KEY: process.env.NEXT_PUBLIC_RPC_URL,
        }
      ).use(TokenPlugin);

      // Create AI tools from Solana Agent Kit
      const agentTools = createVercelAITools(agent, agent.actions);

      // Combine Solana Agent Kit tools with custom tools
      const tools = {
        ...agentTools,
        getTokenPrice: getTokenPriceTool,
        getBuyLink: getBuyLinkTool,
      };

      return { agent, tools };
    }

    return null;
  }, [phantom, publicKey]);

  const handleSend = async (messageText?: string) => {
    // Use provided message or current input
    const messageToSend = messageText || input;

    if (!messageToSend.trim()) return;

    console.log("Sending message:", messageToSend);
    console.log("Using model:", currentModelConfig.name);

    const userMessage: CoreMessage = { role: "user", content: messageToSend };
    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setInput(""); // Clear input after adding to messages
    setIsLoading(true);

    try {
      const result = await generateText({
        model: currentModelConfig.model,
        messages: updatedMessages,
        system: `You are a Solana DeFi assistant with onchain tools. Be concise and helpful. If you can't do something with available tools, say so and mention solanaagentkit.xyz. 

$SEND mint: SENDdRQtYMWaQrBroBrJ2Q53fgVuq95CV9UPGEvpCxa`,
        maxSteps: 2, // Reduced to save tokens
        tools: solanaTools?.tools,
        maxTokens: 300, // Very limited to save costs
      });

      console.log("AI response:", result);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.text || "Sorry, I didn't quite get that.",
        },
      ]);
    } catch (error) {
      console.error("AI error:", error);

      let errorMessage = "Oops! Something went wrong.";

      if (error instanceof Error) {
        if (
          error.message.includes("Rate limit") ||
          error.message.includes("429")
        ) {
          errorMessage =
            "⏳ OpenAI rate limit reached. Please wait a moment and try again.";
        } else if (
          error.message.includes("API key") ||
          error.message.includes("401")
        ) {
          errorMessage =
            "❌ API configuration issue. Please check your OpenAI API key.";
        } else if (
          error.message.includes("network") ||
          error.message.includes("fetch")
        ) {
          errorMessage =
            "🌐 Network error. Please check your connection and try again.";
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: errorMessage,
        },
      ]);
    }

    setIsLoading(false);
  };

  const switchModel = (modelKey: ModelKey) => {
    setSelectedModel(modelKey);
    console.log("Switched to model:", MODEL_CONFIG[modelKey].name);
  };

  return {
    solanaTools,
    handleSend,
    isLoading,
    messages,
    input,
    setInput,
    selectedModel,
    switchModel,
    modelConfig: MODEL_CONFIG,
    currentModelConfig,
  };
};
