"use client";

import ChatBar from "@/components/ChatBar";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, User } from "lucide-react";
import { useEffect, useRef } from "react";

interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: Date;
}

// Add markdown link parser
const parseMarkdownLinks = (text: string) => {
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = linkRegex.exec(text)) !== null) {
    // Add text before the link
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    // Add the link
    parts.push(
      <a
        key={match.index}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-purple-600 hover:text-purple-700 underline"
      >
        {match[1]}
      </a>
    );

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : text;
};

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  isLoading?: boolean;
}

export default function ChatInterface({
  messages,
  onSendMessage,
  isLoading = false,
}: ChatInterfaceProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTimestamp = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  // Animation variants
  const messageVariants = {
    hidden: {
      opacity: 0,
      y: 20,
      scale: 0.95,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 500,
        damping: 30,
      },
    },
  };

  const loadingVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25,
      },
    },
  };

  return (
    <div className="flex-1 flex flex-col h-screen">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex items-center justify-center h-full"
          >
            <div className="text-center flex flex-col items-center gap-4 text-gray-500">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
              >
                <img src="https://i.ibb.co/S4GtP72L/Design-f-r-titlu-2-1-removebg-preview-1.png" alt="PilotX" className="w-30 h-10 object-contain" />
              </motion.div>
            
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-gray-600 max-w-md"
              >
                Start a conversation with our AI assistant. Ask anything about
                DeFi, Solana, or get help with your trading needs.
              </motion.p>
            </div>
          </motion.div>
        ) : (
          <div className="max-w-4xl mx-auto py-6">
            <AnimatePresence>
              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  variants={messageVariants}
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  transition={{ delay: index * 0.1 }}
                  className={`mb-6 flex gap-4 ${
                    message.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {/* Avatar */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 + 0.2, type: "spring" }}
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      message.role === "user"
                        ? "bg-gradient-to-r from-[#9945FF] to-[#14F195] text-white"
                        : ""
                    }`}
                  >
                    {message.role === "user" ? (
                      <User size={16} />
                    ) : (
                      <img
                        src="https://i.ibb.co/mV4g7ppy/Design-f-r-titlu-2-1-removebg-preview-1.png"
                        alt="PilotX"
                        width={40}
                        height={40}
                      />
                    )}
                  </motion.div>

                  {/* Message Content */}
                  <div
                    className={`flex-1 max-w-3xl ${
                      message.role === "user" ? "text-right" : "text-left"
                    }`}
                  >
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 + 0.3 }}
                      className={`inline-block p-4 rounded-lg ${
                        message.role === "user"
                          ? "text-black rounded-br-sm"
                          : " text-black rounded-bl-sm"
                      } w-full lg:w-[600px] break-words`}
                    >
                      <p className="break-words">
                        {parseMarkdownLinks(message.content)}
                      </p>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.1 + 0.5 }}
                      className={`text-xs text-gray-500 mt-1 ${
                        message.role === "user" ? "text-right" : "text-left"
                      }`}
                    >
                      {formatTimestamp(message.timestamp)}
                    </motion.div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Loading indicator */}
            <AnimatePresence>
              {isLoading && (
                <motion.div
                  variants={loadingVariants}
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  className="mb-6 flex gap-4"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center">
                    <img
                      src="https://i.ibb.co/mV4g7ppy/Design-f-r-titlu-2-1-removebg-preview-1.png"
                      alt="PilotX"
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                  </div>
                  <div className="flex-1 max-w-3xl">
                    <div className="inline-block p-4  rounded-lg rounded-bl-sm">
                      <div className="flex items-center gap-1">
                        <span className="text-gray-600 font-medium">
                          Executing
                        </span>
                        <motion.span
                          className="text-gray-600"
                          animate={{
                            opacity: [0, 1, 1, 0],
                          }}
                          transition={{
                            duration: 1.2,
                            repeat: Infinity,
                            times: [0, 0.25, 0.75, 1],
                          }}
                        >
                          .
                        </motion.span>
                        <motion.span
                          className="text-gray-600"
                          animate={{
                            opacity: [0, 0, 1, 1, 0],
                          }}
                          transition={{
                            duration: 1.2,
                            repeat: Infinity,
                            times: [0, 0.25, 0.5, 0.75, 1],
                          }}
                        >
                          .
                        </motion.span>
                        <motion.span
                          className="text-gray-600"
                          animate={{
                            opacity: [0, 0, 0, 1, 1, 0],
                          }}
                          transition={{
                            duration: 1.2,
                            repeat: Infinity,
                            times: [0, 0.25, 0.5, 0.75, 0.9, 1],
                          }}
                        >
                          .
                        </motion.span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Compact ChatBar Input Area */}
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="border-t border-gray-200 bg-white"
      >
        <div className="max-w-4xl mx-auto">
          <ChatBar
            onSendMessage={onSendMessage}
            variant="compact"
            disabled={isLoading}
          />
        </div>
      </motion.div>
    </div>
  );
}
