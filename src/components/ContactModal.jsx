import React, { useState } from "react";
import { X, CheckCircle2 } from "lucide-react";
import { sanitizeInput, checkRateLimit } from "../utils/security";

export default function ContactModal({ open, onClose, onSubmitTicket }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!checkRateLimit("contact-form", 3, 60000).allowed) return;
    onSubmitTicket({
      sender: `${sanitizeInput(name)} (${sanitizeInput(email)})`,
      subject: "Working Contact Form Inquiry",
      message: sanitizeInput(message),
    });
    setSent(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Contact Archive Support</h2>
          <button onClick={() => { setSent(false); onClose(); }}><X className="w-4 h-4" /></button>
        </div>

        {sent ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-600" />
            <p className="text-sm font-bold">Inquiry Dispatched to Admin Console</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm" />
            <textarea required rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-full bg-black text-white text-sm font-semibold">Send Message</button>
          </form>
        )}
      </div>
    </div>
  );
}
