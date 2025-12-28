"use client";

import { Send, Sparkles } from "lucide-react";
import { useRef, useState } from "react";

interface ChatBarProps {
  onSendMessage: (message: string) => void;
  variant?: "default" | "compact";
  disabled?: boolean;
}

export default function ChatBar({
  onSendMessage,
  variant = "default",
  disabled = false,
}: ChatBarProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Simple static placeholder instead of animated one
  const placeholder = "Ask anything about DeFi, Solana, or crypto trading...";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !disabled) {
      onSendMessage(input.trim());
      setInput("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);

    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  // Different styles based on variant
  const isCompact = variant === "compact";
  const containerClasses = isCompact
    ? "w-full mx-auto px-4 py-2"
    : "w-full max-w-5xl lg:w-4xl mx-auto px-6 py-4";

  const contentPadding = isCompact ? "p-3" : "p-6";
  const inputHeight = isCompact ? "min-h-[44px]" : "min-h-[56px]";
  const buttonSize = isCompact ? "w-10 h-10" : "w-12 h-12";
  const iconSize = isCompact ? "w-4 h-4" : "w-5 h-5";
  const textSize = isCompact ? "text-base" : "text-lg";

  return (
    <div className={containerClasses}>
      {/* Glass blur container */}
      <div className="relative">
        {/* Show animated gradients only for default variant */}
        {!isCompact && (
          <>
            {/* Animated moving gradient shadow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-[#9945FF] via-[#14F195] to-[#9945FF] rounded-2xl opacity-30 blur-sm animate-pulse"></div>
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#9945FF] via-[#14F195] to-[#9945FF] rounded-2xl opacity-20 animate-spin-slow"></div>
          </>
        )}

        {/* Background blur effect */}
        <div
          className={`absolute inset-0 bg-white/20 backdrop-blur-xl ${
            isCompact ? "rounded-lg" : "rounded-2xl"
          } border border-white/30 shadow-2xl`}
        ></div>

        {/* Animated gradient border with Solana colors */}
        <div
          className={`absolute inset-0 ${
            isCompact ? "rounded-lg" : "rounded-2xl"
          } bg-gradient-to-r from-[#9945FF]/30 via-[#14F195]/30 to-[#9945FF]/30 p-[1px] ${
            !isCompact ? "animate-gradient-x" : ""
          }`}
        >
          <div
            className={`w-full h-full bg-white/80 backdrop-blur-xl ${
              isCompact ? "rounded-lg" : "rounded-2xl"
            }`}
          ></div>
        </div>

        {/* Content */}
        <div className={`relative ${contentPadding}`}>
          <form onSubmit={handleSubmit} className="flex items-end gap-3">
            {/* Input container */}
            <div className="flex-1 relative">
              {/* Sparkle icon with Solana colors */}
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10">
                <Sparkles
                  className={`${iconSize} text-[#9945FF] ${
                    !isCompact ? "animate-pulse" : ""
                  }`}
                />
              </div>

              {/* Textarea */}
              <textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                disabled={disabled}
                className={`w-full ${inputHeight} max-h-32 pl-10 pr-4 py-3 bg-transparent border-transparent border-none outline-none focus:outline-none focus:ring-0 resize-none text-gray-800 ${textSize} disabled:opacity-50`}
                rows={1}
              />
            </div>

            {/* Send button with Solana gradient */}
            <button
              type="submit"
              disabled={!input.trim() || disabled}
              className={`flex-shrink-0 ${buttonSize} bg-gradient-to-r from-[#9945FF] to-[#14F195] hover:from-[#8A3FFF] hover:to-[#12D184] disabled:bg-gray-300 disabled:cursor-not-allowed text-white ${
                isCompact ? "rounded-lg" : "rounded-xl"
              } flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl`}
            >
              <Send className={iconSize} />
            </button>
          </form>

          {/* Helper text - only show for default variant */}
          {!isCompact && (
            <div className="mt-4 text-center">
              <p className="text-sm text-gray-500">
                Press{" "}
                <kbd className="px-2 py-1 bg-gray-100 rounded text-xs font-mono">
                  Enter
                </kbd>{" "}
                to send,
                <kbd className="px-2 py-1 bg-gray-100 rounded text-xs font-mono ml-1">
                  Shift + Enter
                </kbd>{" "}
                for new line
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
