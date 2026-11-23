import React from "react";

export default function Footer({ onOpenLegal, onOpenContact, onTrigger404 }) {
  return (
    <footer className="bg-[#111111] text-white mt-20 px-4 md:px-10 py-12 text-xs">
      <div className="max-w-7xl mx-auto grid sm:grid-cols-3 gap-8 pb-8 border-b border-neutral-800">
        <div className="space-y-2">
          <p className="font-extrabold text-sm tracking-tight">Scores</p>
          <p className="text-neutral-400 leading-relaxed">
            Authenticated vintage retail, graded wholesale bales, and live archive auctions protected by Escrow.
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-bold uppercase tracking-wider text-neutral-300">Governance & Legal</p>
          <ul className="space-y-1.5 text-neutral-400">
            <li><button onClick={() => onOpenLegal("terms")} className="hover:text-white">Terms & Conditions</button></li>
            <li><button onClick={() => onOpenLegal("privacy")} className="hover:text-white">Privacy Policy</button></li>
            <li><button onClick={() => onOpenLegal("audit")} className="hover:text-white">Security & SEO Compliance Audit</button></li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-bold uppercase tracking-wider text-neutral-300">Support & Navigation</p>
          <ul className="space-y-1.5 text-neutral-400">
            <li><button onClick={onOpenContact} className="hover:text-white">Working Contact Form</button></li>
            <li><button onClick={onTrigger404} className="hover:text-white">Preview Custom 404 Page</button></li>
          </ul>
        </div>
      </div>
      <p className="max-w-7xl mx-auto pt-6 text-neutral-500">
        © {new Date().getFullYear()} Scores. All rights reserved.
      </p>
    </footer>
  );
}
