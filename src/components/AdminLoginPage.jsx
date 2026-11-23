import React, { useState } from "react";
import { ShieldCheck, AlertCircle } from "lucide-react";
import { sanitizeInput, checkRateLimit } from "../utils/security";

export default function AdminLoginPage({ users, onAdminAuthenticated, onReturnStore }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleAdminLogin = (e) => {
    e.preventDefault();
    const rate = checkRateLimit("admin-login", 5, 60000);
    if (!rate.allowed) {
      setError(`Security lock active. Retry in ${rate.retryAfterSec}s.`);
      return;
    }

    const admin = users.find(
      (u) =>
        u.role === "admin" &&
        u.email.toLowerCase() === sanitizeInput(email).toLowerCase() &&
        u.password === password
    );

    if (!admin) {
      setError("Invalid moderator credentials.");
      return;
    }

    setError("");
    onAdminAuthenticated(admin);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full border border-neutral-200 rounded-2xl p-8 space-y-5 shadow-sm bg-white">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-black text-white flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold">Scores — Admin Portal</h1>
            <p className="text-xs text-neutral-500">Restricted Moderation & Operations Access</p>
          </div>
        </div>

        <form onSubmit={handleAdminLogin} className="space-y-3.5">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Admin email"
            className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
          />

          {error && (
            <p className="text-xs text-red-600 font-medium flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4" /> {error}
            </p>
          )}

          <button type="submit" className="w-full py-3 rounded-full bg-black text-white text-sm font-semibold">
            Authenticate Admin Session
          </button>
        </form>

        <button onClick={onReturnStore} className="w-full text-xs text-neutral-500 hover:text-black underline">
          ← Back to Public Storefront
        </button>
      </div>
    </div>
  );
}