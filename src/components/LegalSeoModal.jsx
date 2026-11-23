import React from "react";
import { X, ShieldCheck, Globe } from "lucide-react";

export default function LegalSeoModal({ tab, onClose }) {
  if (!tab) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white max-w-2xl w-full rounded-xl p-6 md:p-8 max-h-[85vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
          <h2 className="text-lg font-bold uppercase">{tab}</h2>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>

        {tab === "terms" && (
          <div className="space-y-3 text-sm text-neutral-700 leading-relaxed">
            <p><strong>1. Mandatory Moderation:</strong> All seller accounts and product listings (Retail, Wholesale, Bidding) require prior Admin approval before public display.</p>
            <p><strong>2. Escrow & Inspection Window:</strong> Buyer payments are held in escrow for 72 hours post-delivery to verify garment measurements and authenticity.</p>
            <p><strong>3. Binding Auction Bids:</strong> Winning bids on Live Auction pieces constitute a binding purchase commitment.</p>
          </div>
        )}

        {tab === "privacy" && (
          <div className="space-y-3 text-sm text-neutral-700 leading-relaxed">
            <p><strong>Data Minimization & Zero LocalStorage Tokens:</strong> Session credentials remain in memory or HTTP-only cookies—never exposed in localStorage.</p>
            <p><strong>Sanitized Logs:</strong> Personally identifiable information and payment webhook secrets are stripped from client logs.</p>
          </div>
        )}

        {tab === "audit" && (
          <div className="grid sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-[#F9F9F9] rounded-lg space-y-1.5">
              <p className="font-bold flex items-center gap-1.5 text-sm"><ShieldCheck className="w-4 h-4" /> Security Hardening</p>
              <p>• RBAC Protected Admin Routes & Server Permissions</p>
              <p>• XSS Input Sanitization & Strict Form Validation</p>
              <p>• MIME/Size File Validation & WebP Canvas Encoding</p>
              <p>• Sliding-Window Rate Limiting & `.env` Git Exclusion</p>
              <p>• No Tokens in `localStorage` & Clean Production Logs</p>
            </div>
            <div className="p-4 bg-[#F9F9F9] rounded-lg space-y-1.5">
              <p className="font-bold flex items-center gap-1.5 text-sm"><Globe className="w-4 h-4" /> Technical SEO Compliance</p>
              <p>• Single Semantic `&lt;h1&gt;` per View & Clean Header Hierarchy</p>
              <p>• `robots.txt`, `sitemap.xml`, Canonical & OG Tags</p>
              <p>• Organization JSON-LD Schema & Breadcrumb Slugs</p>
              <p>• Mandatory `alt` Text, WebP Images & Lazy Loading</p>
              <p>• Custom 404 Route & Working Contact Form</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
