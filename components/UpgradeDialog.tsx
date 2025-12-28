import { Dialog, Transition } from "@headlessui/react";
import { Check } from "lucide-react";
import { Fragment } from "react";

interface UpgradeDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const packages = [
  {
    name: "Free",
    price: "$0",
    features: [
      "Basic AI assistance",
      "Token price checking",
      "Basic trading tools",
      "Community support",
    ],
    buttonText: "Current Plan",
    buttonClass: "bg-gray-100 text-gray-600",
  },
  {
    name: "Pro",
    price: "0.1 SOL",
    period: "per month",
    features: [
      "Advanced AI assistance",
      "Real-time price alerts",
      "Advanced trading tools",
      "Priority support",
      "Custom trading strategies",
      "Portfolio analytics",
    ],
    buttonText: "Upgrade to Pro",
    buttonClass: "bg-gradient-to-r from-[#9945FF] to-[#14F195] text-white",
    highlighted: true,
  },
];

export default function UpgradeDialog({ isOpen, onClose }: UpgradeDialogProps) {
  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title
                  as="h3"
                  className="text-2xl font-bold leading-6 text-gray-900 mb-8"
                >
                  Choose Your Plan
                </Dialog.Title>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {packages.map((pkg) => (
                    <div
                      key={pkg.name}
                      className={`rounded-xl p-6 ${
                        pkg.highlighted
                          ? "border-2 border-[#9945FF] shadow-lg"
                          : "border border-gray-200"
                      }`}
                    >
                      <h4 className="text-xl font-bold text-gray-900 mb-2">
                        {pkg.name}
                      </h4>
                      <div className="mb-4">
                        <span className="text-3xl font-bold text-gray-900">
                          {pkg.price}
                        </span>
                        {pkg.period && (
                          <span className="text-gray-500 ml-1">
                            {pkg.period}
                          </span>
                        )}
                      </div>
                      <ul className="space-y-3 mb-6">
                        {pkg.features.map((feature) => (
                          <li key={feature} className="flex items-center">
                            <Check className="h-5 w-5 text-[#9945FF] mr-2" />
                            <span className="text-gray-600">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      <button
                        className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${pkg.buttonClass}`}
                        onClick={() => {
                          if (pkg.name === "Pro") {
                            // Handle upgrade to pro
                            console.log("Upgrading to Pro...");
                          }
                        }}
                      >
                        {pkg.buttonText}
                      </button>
                    </div>
                  ))}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
