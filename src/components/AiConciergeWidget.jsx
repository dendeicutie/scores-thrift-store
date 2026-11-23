import React, { useState } from "react";
import { MessageCircle, X, Send, Bot, UserCheck } from "lucide-react";
import { sanitizeInput } from "../utils/security";

export default function AiConciergeWidget({ adminOnline, currentUser, onEscalateTicket }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      from: "bot",
      text: "Welcome to Scores. Ask about escrow protection, wholesale bale MOQs, live bidding, or seller approval.",
    },
  ]);

  const generateReply = async (question) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (apiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `You are the concise customer service AI for Scores, an online thrift store with Retail (1-of-1), Wholesale bales, and Live Auctions. Every seller and post requires Admin approval. Escrow protects buyers. User role: ${currentUser.role}. Question: ${question}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        const data = await res.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) return reply;
      } catch {
        // Fallback to deterministic policy engine
      }
    }

    const q = question.toLowerCase();
    if (q.includes("seller") || q.includes("approve") || q.includes("post")) {
      return "New seller accounts and submitted product posts enter our Admin Moderation Queue first. Approval typically completes within 2–4 hours.";
    }
    if (q.includes("wholesale") || q.includes("bale")) {
      return "Wholesale bales list the Minimum Order Quantity (MOQ) and per-piece breakdown. Funds are held in Escrow until bale inspection.";
    }
    if (q.includes("bid") || q.includes("auction")) {
      return "Live Auctions require bids above the current bid plus minimum increment. Winning bidders complete checkout under Escrow protection.";
    }
    return "All purchases are covered by Scores Escrow (72-hour inspection window). Click 'Escalate to Admin' below if you need human review.";
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const clean = sanitizeInput(input);
    if (!clean) return;
    setMessages((prev) => [...prev, { from: "user", text: clean }]);
    setInput("");

    if (adminOnline) {
      setMessages((prev) => [
        ...prev,
        {
          from: "bot",
          text: "Admin Live Desk is currently ONLINE. Your message has been routed directly to the active moderator.",
        },
      ]);
      onEscalateTicket({ sender: currentUser.name, subject: "Live Desk Chat", message: clean });
      return;
    }

    setLoading(true);
    const reply = await generateReply(clean);
    setLoading(false);
    setMessages((prev) => [...prev, { from: "bot", text: reply }]);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-80 sm:w-96 bg-white border border-neutral-300 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
          <div className="bg-black text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {adminOnline ? <UserCheck className="w-4 h-4 text-emerald-400" /> : <Bot className="w-4 h-4 text-amber-400" />}
              <div>
                <p className="text-xs font-bold">
                  {adminOnline ? "Admin Live Support" : "Automated AI Concierge"}
                </p>
                <p className="text-[10px] text-neutral-300">
                  {adminOnline ? "Human moderator active" : "Admin offline • Instant AI replies"}
                </p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close support chat">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 h-64 overflow-y-auto space-y-2.5 bg-[#F9F9F9] text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-2.5 rounded-xl max-w-[85%] leading-relaxed ${
                  m.from === "user"
                    ? "bg-black text-white ml-auto"
                    : "bg-white border border-neutral-200 text-neutral-800"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && <p className="text-neutral-400 italic">AI Concierge is typing...</p>}
          </div>

          <div className="px-3 py-1.5 bg-neutral-100 border-t border-neutral-200 flex justify-between items-center text-[11px]">
            <span className="text-neutral-500">Need human follow-up?</span>
            <button
              type="button"
              onClick={() => {
                onEscalateTicket({
                  sender: currentUser.name,
                  subject: "AI Concierge Escalation",
                  message: messages[messages.length - 1]?.text || "Requested human review",
                });
                setMessages((prev) => [
                  ...prev,
                  { from: "bot", text: "Ticket logged for the Admin Console." },
                ]);
              }}
              className="font-semibold underline hover:text-black"
            >
              Escalate to Admin
            </button>
          </div>

          <form onSubmit={handleSend} className="p-2.5 bg-white border-t border-neutral-200 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              className="flex-1 text-xs px-3 py-2 rounded-full bg-[#F5F5F5] outline-none"
            />
            <button type="submit" aria-label="Send message" className="p-2 rounded-full bg-black text-white">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-black text-white text-xs font-semibold shadow-lg hover:bg-neutral-800"
        >
          <MessageCircle className="w-4 h-4" />
          {adminOnline ? "Live Support" : "24/7 AI Support"}
        </button>
      )}
    </div>
  );
}
