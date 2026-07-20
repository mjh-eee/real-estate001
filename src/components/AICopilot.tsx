import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Send, X, ArrowUpRight, Bot, User } from "lucide-react";
import { api } from "../services/api";

interface Message {
  role: "assistant" | "user";
  text: string;
}

export default function AICopilot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Greetings. I am your EliteEstates AI Portfolio Copilot. Whether you are looking to calculate a mortgage, generate investment projections, or curate architectural concepts, I am here to provide bespoke assistance.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || isLoading) return;

    if (!textToSend) setInput("");
    setMessages((prev) => [...prev, { role: "user", text }]);
    setIsLoading(true);

    try {
      const response = await api.queryAIAssistant(text);
      setMessages((prev) => [...prev, { role: "assistant", text: response.text }]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "My apologies. I encountered a connectivity issue. Please check your workspace's API key configurations in Settings > Secrets.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    "What is Malibu's luxury real estate outlook?",
    "Calculate mortgage for an $18.5M villa.",
    "Recommend post-minimalist waterfront properties.",
  ];

  return (
    <>
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-gradient-to-r from-slate-900 to-slate-950 hover:from-slate-800 hover:to-slate-900 text-white font-semibold py-3.5 px-5 rounded-full shadow-2xl border border-slate-800 cursor-pointer"
      >
        <Sparkles className="w-5 h-5 text-accent animate-pulse" />
        <span className="text-sm tracking-wide">AI Copilot</span>
      </motion.button>

      {/* Chat Window Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed bottom-24 right-6 w-[420px] max-w-[calc(100vw-32px)] h-[600px] z-50 flex flex-col bg-slate-950 text-white rounded-[24px] border border-slate-800/80 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/40">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center border border-accent/20">
                  <Sparkles className="w-4 h-4 text-accent" />
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-wide">EliteEstates Copilot</h3>
                  <p className="text-[10px] text-accent font-medium uppercase tracking-widest">Active • AI Advisor</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-800/80 flex items-center justify-center text-slate-400 hover:text-white transition-colors duration-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message History */}
            <div className="flex-grow overflow-y-auto p-5 space-y-4 no-scrollbar">
              {messages.map((msg, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      msg.role === "user" ? "bg-secondary text-white" : "bg-slate-800 text-accent border border-slate-700"
                    }`}
                  >
                    {msg.role === "user" ? <User className="w-4.5 h-4.5" /> : <Bot className="w-4.5 h-4.5" />}
                  </div>
                  <div
                    className={`p-3.5 rounded-[16px] text-xs leading-relaxed max-w-[80%] ${
                      msg.role === "user"
                        ? "bg-secondary text-white font-medium rounded-tr-none"
                        : "bg-slate-900 text-slate-100 rounded-tl-none border border-slate-800/50"
                    }`}
                  >
                    {msg.text}
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-800 text-accent border border-slate-700 flex items-center justify-center">
                    <Bot className="w-4.5 h-4.5" />
                  </div>
                  <div className="p-3.5 rounded-[16px] rounded-tl-none bg-slate-900 border border-slate-800/50 flex items-center gap-1.5 text-xs text-slate-400">
                    <span>Curating intelligence</span>
                    <span className="flex gap-0.5">
                      <span className="w-1 h-1 bg-accent rounded-full animate-bounce delay-100" />
                      <span className="w-1 h-1 bg-accent rounded-full animate-bounce delay-200" />
                      <span className="w-1 h-1 bg-accent rounded-full animate-bounce delay-300" />
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            {messages.length === 1 && (
              <div className="px-5 py-3 space-y-1.5 border-t border-slate-800/40 bg-slate-900/10">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1.5">Suggested Curations</p>
                {suggestions.map((sug, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(sug)}
                    className="w-full text-left p-2.5 rounded-[12px] bg-slate-900/60 hover:bg-slate-900 text-[11px] text-slate-300 hover:text-white transition-all duration-300 border border-slate-800/40 hover:border-slate-700 flex items-center justify-between group cursor-pointer"
                  >
                    <span>{sug}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </button>
                ))}
              </div>
            )}

            {/* Input Footer */}
            <div className="p-4 border-t border-slate-800/80 bg-slate-900/40 flex items-center gap-2">
              <input
                type="text"
                placeholder="Ask EliteEstates Advisor..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                className="flex-grow bg-slate-900 text-white placeholder-slate-500 rounded-[12px] px-4 py-3 border border-slate-800/80 focus:border-accent focus:outline-none text-xs transition-colors"
              />
              <button
                onClick={() => handleSend()}
                disabled={isLoading}
                className="w-11 h-11 shrink-0 rounded-[12px] bg-accent hover:bg-amber-600 disabled:bg-slate-800 text-slate-950 font-bold flex items-center justify-center transition-colors duration-300 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
