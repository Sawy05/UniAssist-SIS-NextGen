import React, { useState, useRef, useEffect } from "react";
import { Student, ChatMessage, MBTIType, LearningStyle } from "../types/sis";
import {
  MessageSquare,
  Send,
  Sparkles,
  Bot,
  User,
  Sliders,
  CheckCircle2,
  Brain,
  ShieldCheck,
  Flame,
  Terminal,
} from "lucide-react";
import { sendChatMessage } from "../services/apiClient";

interface ChatbotViewProps {
  student: Student;
}

export const ChatbotView: React.FC<ChatbotViewProps> = ({ student }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-init",
      sender: "bot",
      text: `Hello ${student.student_name}! I am your UniAssist AI Academic Advisor & Educational Tutor.\n\nI have adapted my explanations for your **${student.mbti}** personality and **${student.learning_style}** learning style. You can ask me anything about algorithms, course prerequisites, exam preparation, or university academic bylaws.`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      source: "Verified Knowledge Base",
      confidence: 1.0,
      mbti_tailored: `${student.mbti} (${student.learning_style})`,
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [customMbti, setCustomMbti] = useState<MBTIType>(student.mbti);
  const [customStyle, setCustomStyle] = useState<LearningStyle>(student.learning_style);
  const [temperature, setTemperature] = useState<number>(0.4);
  const [showSettings, setShowSettings] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const quickPrompts = [
    "Explain QuickSort algorithm and its time complexity",
    "What are ACID properties in database management systems?",
    "What is the university policy on minimum CGPA for academic good standing?",
    "What is the difference between TCP and UDP?",
    "How does backpropagation work in deep learning neural networks?",
    "What are the graduation requirements for Senior Capstone?",
  ];

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await sendChatMessage(
        query,
        student.student_id,
        customMbti,
        customStyle,
        temperature
      );

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: res.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        source: res.source,
        confidence: res.confidence,
        category: res.category,
        tags: res.tags,
        mbti_tailored: res.mbti_tailored,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-err-${Date.now()}`,
          sender: "bot",
          text: "I experienced a temporary communication glitch, but here is guidance based on institutional regulations: Maintain a CGPA above 2.00 to stay in Good Standing, and consult your department advisor.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          source: "SIS Academic Engine",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[680px] max-w-5xl mx-auto w-full p-2 sm:p-4 pb-8">
      {/* Header & Persona Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 mb-3 shadow-md flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white shadow-md shadow-indigo-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">AI Academic Tutor & Advisor</h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                Hybrid Semantic + LLM
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Active Persona: <strong className="text-indigo-300">{customMbti}</strong> • <strong className="text-cyan-300">{customStyle} Learner</strong>
            </p>
          </div>
        </div>

        {/* Persona & Temperature Toggle */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className={`p-2 rounded-xl border transition-all cursor-pointer ${
            showSettings
              ? "bg-indigo-600 border-indigo-500 text-white"
              : "bg-slate-800 border-slate-700 text-slate-300 hover:text-white"
          }`}
          title="Customize Pedagogical Persona & Temperature"
        >
          <Sliders className="w-4 h-4" />
        </button>
      </div>

      {/* Settings Drawer */}
      {showSettings && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 mb-3 space-y-3 shrink-0 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* MBTI Persona */}
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Student MBTI Type:
              </label>
              <select
                value={customMbti}
                onChange={(e) => setCustomMbti(e.target.value as MBTIType)}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-1.5 focus:ring-1 focus:ring-indigo-500"
              >
                {["INTJ", "INTP", "ENTJ", "ENTP", "ENFJ", "ENFP", "INFJ", "INFP", "ISTJ", "ISFJ", "ISTP"].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Learning Style */}
            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                Preferred Learning Style:
              </label>
              <select
                value={customStyle}
                onChange={(e) => setCustomStyle(e.target.value as LearningStyle)}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-1.5 focus:ring-1 focus:ring-indigo-500"
              >
                <option value="Visual">Visual (Diagrams & Structured Schemas)</option>
                <option value="Kinesthetic">Kinesthetic (Code Examples & Debugging)</option>
                <option value="Auditory">Auditory (Conversational Metaphors)</option>
                <option value="Reading/Writing">Reading/Writing (Textbook & Bylaws)</option>
              </select>
            </div>

            {/* Temperature Slider */}
            <div>
              <div className="flex justify-between text-[11px] font-semibold text-slate-400 mb-1">
                <span>Temperature (Creativity)</span>
                <span className="font-mono text-indigo-300">{temperature}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.9"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-3 p-3 bg-slate-950/70 border border-slate-800/80 rounded-2xl custom-scrollbar mb-3">
        {messages.map((msg) => {
          const isBot = msg.sender === "bot";

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${isBot ? "justify-start" : "justify-end"}`}
            >
              {isBot && (
                <div className="w-7 h-7 rounded-lg bg-indigo-600/30 border border-indigo-500/40 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-xs leading-relaxed space-y-2 ${
                  isBot
                    ? "bg-slate-900 border border-slate-800 text-slate-200 shadow-md"
                    : "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/20"
                }`}
              >
                {/* Source & Metadata Badge */}
                {isBot && msg.source && (
                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-800/80 text-[10px]">
                    <span className="flex items-center gap-1 font-semibold text-indigo-400">
                      <Sparkles className="w-3 h-3" />
                      {msg.source}
                    </span>
                    {msg.confidence && (
                      <span className="font-mono text-slate-400">
                        {Math.round(msg.confidence * 100)}% Match
                      </span>
                    )}
                  </div>
                )}

                {/* Message Body with Markdown styling */}
                <div className="whitespace-pre-wrap font-sans text-xs sm:text-[13px] leading-relaxed">
                  {msg.text}
                </div>

                <div
                  className={`text-[10px] text-right ${
                    isBot ? "text-slate-500" : "text-indigo-200"
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>

              {!isBot && (
                <div className="w-7 h-7 rounded-lg bg-indigo-500 text-white flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                  {student.student_name[0]}
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-indigo-400 p-2">
            <Bot className="w-4 h-4 animate-spin" />
            <span>Formulating pedagogical explanation tailored to {customMbti}...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 shrink-0">
        {quickPrompts.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            disabled={loading}
            className="text-[11px] px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all whitespace-nowrap cursor-pointer shrink-0 disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="flex items-center gap-2 shrink-0 mt-1">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder={`Ask a question (e.g., algorithms, prerequisites, bylaws)...`}
          disabled={loading}
          className="flex-1 bg-slate-900 border border-slate-800 text-white text-xs sm:text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-500"
        />

        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || loading}
          className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white shadow-md shadow-indigo-600/20 transition-all cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
