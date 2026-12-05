import React from "react";
import {
  Home,
  BarChart3,
  Sparkles,
  Calendar,
  ClipboardList,
  GitFork,
  Calculator,
  MessageSquare,
} from "lucide-react";

interface BottomNavProps {
  activeTab: string;
  onSelectTab: (tab: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const tabs = [
    { id: "home", label: "Home", icon: Home },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "recommender", label: "Courses", icon: Sparkles },
    { id: "timetable", label: "Timetable", icon: Calendar },
    { id: "tasks", label: "Tasks", icon: ClipboardList },
    { id: "roadmap", label: "Roadmap", icon: GitFork },
    { id: "simulator", label: "GPA Calc", icon: Calculator },
    { id: "chat", label: "AI Tutor", icon: MessageSquare },
  ];

  return (
    <nav className="bg-slate-900/95 backdrop-blur-lg border-t border-slate-800/80 px-2 py-2 sticky bottom-0 z-40">
      <div className="flex items-center justify-around gap-1 max-w-4xl mx-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all duration-200 cursor-pointer relative ${
                isActive
                  ? "text-indigo-400 font-semibold"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 font-medium"
              }`}
            >
              <div
                className={`p-1.5 rounded-lg transition-transform duration-200 ${
                  isActive
                    ? "bg-indigo-500/15 text-indigo-400 scale-105"
                    : "text-slate-400"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] tracking-tight mt-0.5 truncate max-w-full">
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute bottom-0 w-6 h-0.5 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
