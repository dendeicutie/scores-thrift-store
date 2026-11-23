import React, { useState, useEffect } from "react";
import { X, Send } from "lucide-react";
import { sanitizeInput } from "../utils/security";

export default function MessageModal({ product, currentUser, onClose }) {
  const [text, setText] = useState("");
  const [thread, setThread] = useState([]);

  useEffect(() => {
    if (product) {
      setThread([
        { sender: product.sellerName, body: "Hi! Ask me for extra flat-lay measurements or bundle pricing." },
      ]);
    }
  }, [product]);

  if (!product) return null;

  const sendMsg = (e) => {
    e.preventDefault();
    const clean = sanitizeInput(text);
    if (!clean) return;
    setThread((prev) => [...prev, { sender: currentUser.name, body: clean }]);
    setText("");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <div>
            <h3 className="text-sm font-bold">Message {product.sellerName}</h3>
            <p className="text-xs text-neutral-500">Re: {product.title}</p>
          </div>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>

        <div className="h-48 overflow-y-auto space-y-2 bg-[#F9F9F9] p-3 rounded-lg text-xs">
          {thread.map((m, idx) => (
            <div key={idx} className="bg-white p-2.5 rounded border border-neutral-200">
              <p className="font-bold text-[11px]">{m.sender}</p>
              <p className="text-neutral-700 mt-0.5">{m.body}</p>
            </div>
          ))}
        </div>

        <form onSubmit={sendMsg} className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ask about measurements, condition, or shipping..."
            className="flex-1 border border-neutral-300 rounded-full px-3.5 py-2 text-xs"
          />
          <button type="submit" className="px-4 py-2 rounded-full bg-black text-white text-xs font-semibold inline-flex items-center gap-1">
            <Send className="w-3.5 h-3.5" /> Send
          </button>
        </form>
      </div>
    </div>
  );
}
