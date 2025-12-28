"use client";

import ChatBar from "@/components/ChatBar";


interface WelcomePageProps {
  onNewChat: () => void;
  onSendMessage?: (message: string) => void;
}

export default function WelcomePage({
  onNewChat,
  onSendMessage,
}: WelcomePageProps) {
  const handleSendMessage = (message: string) => {
    // First create a new chat
    onNewChat();
    // Then send the message (if callback is provided)
    if (onSendMessage) {
      // Small delay to ensure chat is created first
      setTimeout(() => {
        onSendMessage(message);
      }, 100);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen bg-white relative ">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-white to-purple-50/50"></div>

      <div className="relative flex-1 flex items-center justify-center p-8">
        <div className="max-w-4xl mx-auto text-center">
          {/* Main Logo/Icon */}
          <div className="  flex flex-col gap-5 items-center">
            <img
              src="https://i.ibb.co/S4GtP72L/Design-f-r-titlu-2-1-removebg-preview-1.png"
              alt="PilotX"
              width={180}
              height={80}
            />

            <p className="text-xl text-gray-600 ">
              Your AI-powered DeFi agent for Solana
            </p>
          </div>

          {/* Chat Bar Component */}
          <div className="my-8 ">
            <ChatBar onSendMessage={handleSendMessage} />
          </div>

          {/* <QuickActions /> */}
          {/* Footer Note */}
          <div className="text-sm text-gray-500">
            <p>
              PilotX can help with DeFi strategies, Solana ecosystem insights,
              and trading guidance.
              <br />
              Always verify important information and do your own research.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
