import React from "react";
import { Search, Heart, ShoppingBag, ShieldCheck, Store, LogOut } from "lucide-react";

export default function Navbar({
  currentUser,
  onOpenAuth,
  onLogout,
  currency,
  onToggleCurrency,
  adminOnline,
  searchQuery,
  onSearchChange,
  activeMode,
  onSelectMode,
  activeView,
  onNavigate,
  wishlistCount,
  bagCount,
  onOpenBag,
  pendingCount,
}) {
  const handleSignOut = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof onLogout === "function") {
      onLogout();
    } else {
      window.location.href = "/";
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200">
      {/* Utility Bar */}
      <div className="bg-[#F5F5F5] px-4 md:px-10 py-1.5 text-[11px] font-medium text-neutral-700 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${adminOnline ? "bg-emerald-600" : "bg-amber-500"}`} />
            {adminOnline ? "Admin Live Desk" : "24/7 AI Concierge Active"}
          </span>
          <span className="text-neutral-300">|</span>
          <button
            type="button"
            onClick={onToggleCurrency}
            className="hover:text-black hover:underline cursor-pointer"
          >
            Currency: {currency === "PHP" ? "PHP (₱)" : "USD ($)"}
          </button>
        </div>

        <div className="flex items-center gap-3 relative z-50">
          {!currentUser ? (
            <button
              type="button"
              onClick={onOpenAuth}
              className="font-semibold text-black hover:underline cursor-pointer"
            >
              Sign In / Join Us
            </button>
          ) : (
            <>
              <span className="text-neutral-600">
                Hi, <strong className="text-black">{currentUser.name}</strong> ({currentUser.role})
              </span>
              <span className="text-neutral-300">|</span>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1 font-semibold text-black hover:underline cursor-pointer px-2 py-1"
              >
                <LogOut className="w-3 h-3" /> Sign Out
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="px-4 md:px-10 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            onSelectMode("all");
            onNavigate("store");
          }}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-lg bg-[#111111] text-white flex items-center justify-center shadow-sm group-hover:bg-[#9E3500] transition-colors">
            <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" aria-hidden="true">
              <polygon points="16,3 28,12 16,29 4,12" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
              <line x1="4" y1="12" x2="28" y2="12" stroke="currentColor" strokeWidth="1.8" />
              <polygon points="16,6 20,12 16,23 12,12" fill="currentColor" />
            </svg>
          </div>

          <div className="flex flex-col leading-none">
            <span className="font-display font-extrabold tracking-tight text-lg md:text-xl uppercase text-[#111111]">
              Scores
            </span>
            <span className="text-[9px] font-semibold tracking-[0.22em] uppercase text-neutral-400 mt-0.5">
              Curated Archive
            </span>
          </div>
        </button>

        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
          {[
            { id: "all", label: "New Drops" },
            { id: "retail", label: "Retail (1-of-1)" },
            { id: "wholesale", label: "Wholesale Bales" },
            { id: "bidding", label: "Live Auctions" },
          ].map((tab) => (
            <button
              type="button"
              key={tab.id}
              onClick={() => {
                onSelectMode(tab.id);
                onNavigate("store");
              }}
              className={`py-1 border-b-2 transition cursor-pointer ${
                activeView === "store" && activeMode === tab.id
                  ? "border-black text-black font-semibold"
                  : "border-transparent text-neutral-600 hover:text-black"
              }`}
            >
              {tab.label}
            </button>
          ))}

          {currentUser?.role === "seller" && (
            <button
              type="button"
              onClick={() => onNavigate("seller")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                activeView === "seller" ? "bg-black text-white" : "bg-neutral-100 text-black hover:bg-neutral-200"
              }`}
            >
              <Store className="w-3.5 h-3.5" /> Seller Studio
            </button>
          )}

          {currentUser?.role === "admin" && (
            <button
              type="button"
              onClick={() => onNavigate("admin")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                activeView === "admin" ? "bg-black text-white" : "bg-neutral-100 text-black hover:bg-neutral-200"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Admin Console ({pendingCount})
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3">
          <div className="relative hidden sm:block">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Scores..."
              className="bg-[#F5F5F5] focus:bg-white focus:ring-1 focus:ring-black rounded-full pl-9 pr-4 py-1.5 text-sm w-44 md:w-56 outline-none"
            />
          </div>

          <button
            type="button"
            aria-label="Saved pieces"
            onClick={() => onNavigate("store")}
            className="relative p-2 rounded-full hover:bg-neutral-100 cursor-pointer"
          >
            <Heart className="w-5 h-5" />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black text-white text-[10px] flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-label="Shopping bag"
            onClick={onOpenBag}
            className="relative p-2 rounded-full hover:bg-neutral-100 cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            {bagCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black text-white text-[10px] flex items-center justify-center">
                {bagCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="flex lg:hidden items-center gap-2 overflow-x-auto px-4 py-2 border-t border-neutral-100 text-xs font-medium">
        {[
          { id: "all", label: "New Drops" },
          { id: "retail", label: "Retail" },
          { id: "wholesale", label: "Wholesale" },
          { id: "bidding", label: "Auctions" },
        ].map((tab) => (
          <button
            type="button"
            key={tab.id}
            onClick={() => {
              onSelectMode(tab.id);
              onNavigate("store");
            }}
            className={`px-3 py-1 rounded-full shrink-0 ${
              activeView === "store" && activeMode === tab.id
                ? "bg-black text-white"
                : "bg-neutral-100 text-neutral-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
        {currentUser?.role === "seller" && (
          <button
            type="button"
            onClick={() => onNavigate("seller")}
            className="px-3 py-1 rounded-full shrink-0 bg-neutral-900 text-white"
          >
            Seller Studio
          </button>
        )}
        {currentUser?.role === "admin" && (
          <button
            type="button"
            onClick={() => onNavigate("admin")}
            className="px-3 py-1 rounded-full shrink-0 bg-[#9E3500] text-white"
          >
            Admin ({pendingCount})
          </button>
        )}
      </div>

      <div className="bg-[#F5F5F5] border-t border-neutral-200/70 py-2 px-4 text-center text-xs font-medium text-neutral-800">
        Scores Escrow Protection • Every Seller & Listing Verified Before Going Live
      </div>
    </header>
  );
}