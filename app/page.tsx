"use client";

import ChatInterface from "@/components/ChatInterface";
import { usePhantomWallet } from "@/components/PhantomWalletProvider";
import Sidebar from "@/components/Sidebar";
import WelcomePage from "@/components/WelcomePage";
import { useAgent } from "@/hooks/useAgent";
import { AnimatePresence, motion } from "framer-motion";
import { Wallet } from "lucide-react";
import { useEffect, useState } from "react";

interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: Date;
}

interface Chat {
  id: string;
  title: string;
  lastMessage: string;
  timestamp: Date;
  messages: Message[];
}

export default function Home() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);

  // Use the agent hook for AI functionality
  const { messages: agentMessages, isLoading, handleSend } = useAgent();

  // Get wallet connection status
  const { connected, connect, connecting } = usePhantomWallet();

  // Load demo data on first render, but don't auto-select a chat
  useEffect(() => {
    const demoChats: Chat[] = [
      {
        id: "1",
        title: "Getting Started with DeFi",
        lastMessage: "What are the best DeFi protocols on Solana?",
        timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
        messages: [
          {
            id: "1-1",
            content:
              "Hello! I'm new to DeFi on Solana. Can you help me understand the basics?",
            role: "user",
            timestamp: new Date(Date.now() - 1000 * 60 * 35),
          },
          {
            id: "1-2",
            content:
              "Welcome to Solana DeFi! I'd be happy to help you get started. Solana is a high-performance blockchain that hosts many innovative DeFi protocols. Some popular ones include:\n\n• **Jupiter** - DEX aggregator for optimal swap routes\n• **Raydium** - Automated Market Maker (AMM)\n• **Serum** - Central limit order book DEX\n• **Marinade** - Liquid staking protocol\n• **Lido** - Another liquid staking option\n\nWhat specific aspect would you like to explore first?",
            role: "assistant",
            timestamp: new Date(Date.now() - 1000 * 60 * 34),
          },
          {
            id: "1-3",
            content: "What are the best DeFi protocols on Solana?",
            role: "user",
            timestamp: new Date(Date.now() - 1000 * 60 * 30),
          },
        ],
      },
      {
        id: "2",
        title: "Trading Strategies",
        lastMessage: "Thanks for the detailed explanation!",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        messages: [
          {
            id: "2-1",
            content:
              "Can you explain some basic trading strategies for crypto?",
            role: "user",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3),
          },
          {
            id: "2-2",
            content:
              "Certainly! Here are some fundamental trading strategies:\n\n**1. Dollar Cost Averaging (DCA)**\n- Invest fixed amounts regularly regardless of price\n- Reduces impact of volatility\n\n**2. HODLing**\n- Long-term holding strategy\n- Based on belief in long-term value\n\n**3. Swing Trading**\n- Hold positions for days to weeks\n- Capitalize on price swings\n\n**4. Arbitrage**\n- Profit from price differences across exchanges\n- Requires quick execution\n\nRemember: Never invest more than you can afford to lose!",
            role: "assistant",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2.5),
          },
          {
            id: "2-3",
            content: "Thanks for the detailed explanation!",
            role: "user",
            timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
          },
        ],
      },
    ];

    setChats(demoChats);
    // Don't auto-select a chat - show welcome page instead
    // setActiveChat(demoChats[0].id);
  }, []);

  // Effect to sync agent messages with the active chat - only for new chats
  useEffect(() => {
    if (activeChat && agentMessages.length > 0) {
      const currentChat = chats.find((chat) => chat.id === activeChat);

      // Only sync if this is a new chat (empty messages) or if it's an agent-managed chat
      if (
        currentChat &&
        (currentChat.messages.length === 0 ||
          currentChat.id.startsWith("agent-"))
      ) {
        // Convert agent messages to chat messages
        const convertedMessages: Message[] = agentMessages.map(
          (msg, index) => ({
            id: `agent-${activeChat}-${index}`,
            content: msg.content as string,
            role: msg.role as "user" | "assistant",
            timestamp: new Date(),
          })
        );

        // Update the active chat with agent messages
        setChats((prev) =>
          prev.map((chat) => {
            if (chat.id === activeChat) {
              const lastMessage =
                convertedMessages[convertedMessages.length - 1];
              return {
                ...chat,
                title:
                  chat.title === "New Chat" && convertedMessages.length > 0
                    ? generateChatTitle(convertedMessages[0].content)
                    : chat.title,
                lastMessage: lastMessage
                  ? lastMessage.content.substring(0, 100) + "..."
                  : "",
                timestamp: new Date(),
                messages: convertedMessages,
              };
            }
            return chat;
          })
        );
      }
    }
  }, [agentMessages, activeChat]);

  // Effect to handle pending message when a new chat is created
  useEffect(() => {
    if (activeChat && pendingMessage) {
      // Send the pending message through the agent
      handleSend(pendingMessage);
      setPendingMessage(null);
    }
  }, [activeChat, pendingMessage, handleSend]);

  const getCurrentChat = () => {
    return chats.find((chat) => chat.id === activeChat);
  };

  const generateChatTitle = (message: string) => {
    // Generate a title from the first message, max 50 characters
    const title =
      message.length > 50 ? message.substring(0, 47) + "..." : message;
    return title;
  };

  const handleNewChat = () => {
    const newChatId = `agent-${Date.now()}`; // Prefix with 'agent-' to identify AI chats
    const newChat: Chat = {
      id: newChatId,
      title: "New Chat",
      lastMessage: "",
      timestamp: new Date(),
      messages: [],
    };

    setChats((prev) => [newChat, ...prev]);
    setActiveChat(newChatId);
  };

  const handleChatSelect = (chatId: string) => {
    setActiveChat(chatId);
  };

  const handleDeleteChat = (chatId: string) => {
    setChats((prev) => prev.filter((chat) => chat.id !== chatId));

    // If the deleted chat was active, go back to welcome page
    if (activeChat === chatId) {
      setActiveChat(null);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!activeChat) {
      // If no active chat, store the message to send after chat creation
      setPendingMessage(message);
      handleNewChat();
      return;
    }

    const currentChat = getCurrentChat();

    // Check if this is an agent-managed chat (new or agent-prefixed) or a demo chat
    if (
      currentChat &&
      (currentChat.id.startsWith("agent-") || currentChat.messages.length === 0)
    ) {
      // Use the agent's send functionality for AI chats
      await handleSend(message);
    } else {
      // For demo chats, just add the message without AI response
      const userMessage: Message = {
        id: Date.now().toString(),
        content: message,
        role: "user",
        timestamp: new Date(),
      };

      setChats((prev) =>
        prev.map((chat) => {
          if (chat.id === activeChat) {
            return {
              ...chat,
              title:
                chat.title === "New Chat"
                  ? generateChatTitle(message)
                  : chat.title,
              lastMessage: message,
              timestamp: new Date(),
              messages: [...chat.messages, userMessage],
            };
          }
          return chat;
        })
      );
    }
  };

  const currentChat = getCurrentChat();

  // Animation variants
  const pageVariants = {
    initial: {
      opacity: 0,
      x: 50,
      scale: 0.95,
    },
    in: {
      opacity: 1,
      x: 0,
      scale: 1,
    },
    out: {
      opacity: 0,
      x: -50,
      scale: 0.95,
    },
  };

  const pageTransition = {
    type: "tween",
    ease: "anticipate",
    duration: 0.6,
  };

  const chatVariants = {
    initial: {
      opacity: 0,
      x: 100,
      scale: 0.9,
    },
    in: {
      opacity: 1,
      x: 0,
      scale: 1,
    },
    out: {
      opacity: 0,
      x: -100,
      scale: 0.9,
    },
  };

  // Wallet Connection Screen Component
  const WalletConnectionScreen = () => (
    <div className="min-h-screen bg-white flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-8">
        {/* Logo/Branding */}
        <div className="space-y-4">
          <img
            src="https://i.ibb.co/S4GtP72L/Design-f-r-titlu-2-1-removebg-preview-1.png"
            alt="PilotX"
            className="w-50 h-30 mx-auto object-contain"
          />

          <p className="text-xl text-gray-600">
            Advanced AI-Powered Solana DeFi Assistant
          </p>
        </div>

        {/* Connection Required Message */}
        <div className="space-y-4">
          <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200">
            <Wallet className="w-12 h-12 text-[#9945FF] mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Wallet Connection Required
            </h2>
            <p className="text-gray-600">
              Connect your Phantom wallet to start chatting with your AI DeFi
              assistant and access onchain tools.
            </p>
          </div>

          {/* Connect Button */}
          <button
            onClick={connect}
            disabled={connecting}
            className="w-full py-4 px-6 bg-gradient-to-r from-[#9945FF] to-[#14F195] hover:from-[#8A3FFF] hover:to-[#12D184] disabled:opacity-50 disabled:cursor-not-allowed text-white text-lg font-semibold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl flex items-center justify-center gap-3"
          >
            {connecting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Connecting...
              </>
            ) : (
              <>
                <Wallet className="w-5 h-5" />
                Connect Phantom Wallet
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  // If wallet is not connected, show connection screen
  if (!connected) {
    return <WalletConnectionScreen />;
  }

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      <Sidebar
        chats={chats}
        activeChatId={activeChat}
        onChatSelect={handleChatSelect}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
      />

      {/* Animated content area */}
      <div className="flex-1 relative">
        <AnimatePresence mode="wait">
          {activeChat ? (
            <motion.div
              key="chat-interface"
              initial="initial"
              animate="in"
              exit="out"
              variants={chatVariants}
              transition={pageTransition}
              className="absolute inset-0"
            >
              <ChatInterface
                messages={currentChat?.messages || []}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
              />
            </motion.div>
          ) : (
            <motion.div
              key="welcome-page"
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
              className="absolute inset-0"
            >
              <WelcomePage
                onNewChat={handleNewChat}
                onSendMessage={handleSendMessage}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
