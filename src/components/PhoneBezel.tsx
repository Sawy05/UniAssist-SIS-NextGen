import React, { useState, useEffect } from "react";
import { Wifi, BatteryMedium, Signal } from "lucide-react";

interface PhoneBezelProps {
  children: React.ReactNode;
  isExpandedView: boolean;
  onToggleExpandedView: () => void;
}

export const PhoneBezel: React.FC<PhoneBezelProps> = ({
  children,
  isExpandedView,
  onToggleExpandedView,
}) => {
  const [timeStr, setTimeStr] = useState("09:41");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hrs = now.getHours().toString().padStart(2, "0");
      const mins = now.getMinutes().toString().padStart(2, "0");
      setTimeStr(`${hrs}:${mins}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  if (isExpandedView) {
    return (
      <div className="w-full max-w-7xl mx-auto min-h-screen bg-slate-950 text-slate-100 flex flex-col transition-all duration-300">
        <main className="flex-1 flex flex-col">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-3 sm:py-6 px-2 flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Outer Phone Enclosure */}
      <div className="w-full max-w-[420px] bg-slate-900 border-[8px] border-slate-800 rounded-[44px] shadow-2xl shadow-indigo-500/10 flex flex-col relative overflow-hidden transition-all duration-300 ring-1 ring-slate-700/50">
        {/* Native Status Bar */}
        <div className="h-10 bg-slate-900 px-6 flex items-center justify-between text-xs text-slate-300 select-none z-50 shrink-0 border-b border-slate-800/40">
          <span className="font-semibold text-xs tracking-tight text-slate-200">
            {timeStr}
          </span>

          {/* Dynamic Island / Speaker Pill */}
          <div className="w-24 h-4 bg-black rounded-full flex items-center justify-center gap-1.5 px-2">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-800" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800" />
          </div>

          <div className="flex items-center gap-1.5 text-slate-300">
            <Signal className="w-3 h-3 text-slate-400" />
            <Wifi className="w-3 h-3 text-slate-400" />
            <div className="flex items-center gap-0.5">
              <span className="text-[10px] font-mono">98%</span>
              <BatteryMedium className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
        </div>

        {/* Inner Phone Viewport */}
        <div className="flex-1 flex flex-col min-h-[720px] max-h-[820px] overflow-y-auto bg-slate-950 text-slate-100 relative custom-scrollbar">
          {children}
        </div>

        {/* Bottom Home Indicator Bar */}
        <div className="h-6 bg-slate-900 flex items-center justify-center z-50 shrink-0 border-t border-slate-800/40">
          <div className="w-32 h-1 bg-slate-600 rounded-full hover:bg-slate-400 transition-colors cursor-pointer" />
        </div>
      </div>
    </div>
  );
};
