"use client";

import { ArrowLeftRight, Coins, Search, TrendingUp } from "lucide-react";

interface QuickAction {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function QuickActions() {
  const quickActions: QuickAction[] = [
    {
      icon: <ArrowLeftRight className="w-4 h-4" />,
      title: "Swap",
      description: "Trade tokens",
    },
    {
      icon: <TrendingUp className="w-4 h-4" />,
      title: "Markets",
      description: "View trends",
    },
    {
      icon: <Search className="w-4 h-4" />,
      title: "Research",
      description: "Token info",
    },
    {
      icon: <Coins className="w-4 h-4" />,
      title: "Yield",
      description: "Farm rewards",
    },
  ];

  return (
    <div className="flex flex-col items-center gap-4 my-6">
      <h3 className="text-sm font-medium text-gray-600">Quick Actions</h3>

      <div className="flex gap-3">
        {quickActions.map((action, index) => (
          <div key={index} className="relative group cursor-pointer">
            {/* Gradient border */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#9945FF] to-[#14F195] rounded-lg blur-sm group-hover:blur-md transition-all duration-300"></div>

            {/* Card content */}
            <div className="relative bg-white rounded-lg p-3 hover:shadow-md transition-all duration-300 group-hover:scale-105 min-w-[80px]">
              {/* Icon container */}
              <div className="flex items-center justify-center w-8 h-8 bg-gradient-to-r from-[#9945FF] to-[#14F195] rounded-md mb-2 text-white shadow-sm mx-auto">
                {action.icon}
              </div>

              {/* Content */}
              <div className="text-center">
                <h4 className="font-medium text-gray-800 text-xs mb-1">
                  {action.title}
                </h4>
                <p className="text-[10px] text-gray-500 leading-tight">
                  {action.description}
                </p>
              </div>

              {/* Hover indicator */}
              <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-[#9945FF] rounded-full opacity-0 group-hover:opacity-100 animate-pulse transition-opacity duration-300"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default QuickActions;
