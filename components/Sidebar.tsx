"use client";

import { MessageSquare, Plus, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { usePhantomWallet } from "./PhantomWalletProvider";
import UpgradeDialog from "./UpgradeDialog";

interface Message {
  id: string;
  content: string;
  role: "user" | "assistant";
  timestamp: Date;
}

interface Chat {
  id: string;
  title: string;
  timestamp: Date;
  messages: Message[];
}

interface SidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onNewChat: () => void;
  onChatSelect: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
}

export default function Sidebar({
  chats,
  activeChatId,
  onNewChat,
  onChatSelect,
  onDeleteChat,
}: SidebarProps) {
  const [isUpgradeDialogOpen, setIsUpgradeDialogOpen] = useState(false);
  const { publicKey, connect, disconnect } = usePhantomWallet();

  return (
    <>
      <div className="w-64 h-screen bg-gray-50 border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <img
              src="https://i.ibb.co/S4GtP72L/Design-f-r-titlu-2-1-removebg-preview-1.png"
              alt="PilotX"
              className="w-20 h-10 object-contain"
            />
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-semibold text-gray-600">Chats</h2>
            <button
              onClick={onNewChat}
              className="p-1 hover:bg-gray-200 rounded-full transition-colors"
            >
              <Plus className="w-4 h-4 text-gray-600" />
            </button>
          </div>

          <div className="space-y-2">
            {chats.map((chat) => (
              <div
                key={chat.id}
                className={`flex items-center justify-between p-2 rounded-lg transition-colors cursor-pointer ${
                  activeChatId === chat.id
                    ? "bg-purple-100"
                    : "hover:bg-gray-100"
                }`}
                onClick={() => onChatSelect(chat.id)}
              >
                <div className="flex items-center space-x-2">
                  <MessageSquare className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-700">{chat.title}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteChat(chat.id);
                  }}
                  className="p-1 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex flex-col space-y-4">
            <div className="flex ">
              <button
                onClick={() => setIsUpgradeDialogOpen(true)}
                className="flex items-center w-full space-x-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#9945FF] to-[#14F195] text-white text-sm hover:opacity-90 transition-opacity"
              >
                <Sparkles className="w-4 h-4" />
                <span>Upgrade to Pro </span>
              </button>
            </div>
            {!publicKey ? (
              <button
                onClick={connect}
                className="w-full py-2 px-4 bg-[#9945FF] text-white rounded-lg hover:bg-[#7B3FD4] transition-colors"
              >
                Connect Wallet
              </button>
            ) : (
              <button
                onClick={disconnect}
                className="w-full py-2 px-4 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Disconnect Wallet
              </button>
            )}
          </div>
        </div>
      </div>

      <UpgradeDialog
        isOpen={isUpgradeDialogOpen}
        onClose={() => setIsUpgradeDialogOpen(false)}
      />
    </>
  );
}
