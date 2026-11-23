import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const CATEGORIES = ["All", "Tops & T-Shirts", "Hoodies & Sweatshirts", "Jackets", "Trousers"];
const MODES = [
  { id: "all", label: "All Listing Types" },
  { id: "retail", label: "Retail (1-of-1)" },
  { id: "wholesale", label: "Wholesale Bales" },
  { id: "bidding", label: "Live Auctions" },
];
const SIZES = ["All", "M", "L", "XL", "32W", "S-XL"];

export default function FilterSidebar({
  selectedCategory,
  onSelectCategory,
  selectedMode,
  onSelectMode,
  selectedSize,
  onSelectSize,
}) {
  const [openSections, setOpenSections] = useState({ mode: true, size: true });
  const toggle = (key) => setOpenSections((p) => ({ ...p, [key]: !p[key] }));

  return (
    <aside className="w-full md:w-60 shrink-0 pr-0 md:pr-6 space-y-6">
      <ul className="space-y-2.5 text-sm font-medium border-b border-neutral-200 pb-6">
        {CATEGORIES.map((cat) => (
          <li key={cat}>
            <button
              onClick={() => onSelectCategory(cat)}
              className={`text-left transition ${
                selectedCategory === cat
                  ? "text-black font-bold underline underline-offset-4"
                  : "text-neutral-700 hover:text-black"
              }`}
            >
              {cat}
            </button>
          </li>
        ))}
      </ul>

      <div className="border-b border-neutral-200 pb-5">
        <button
          onClick={() => toggle("mode")}
          className="w-full flex items-center justify-between text-sm font-semibold py-1"
        >
          <span>Listing Format</span>
          {openSections.mode ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.mode && (
          <div className="mt-3 space-y-2">
            {MODES.map((m) => (
              <label key={m.id} className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer">
                <input
                  type="radio"
                  name="modeFilter"
                  checked={selectedMode === m.id}
                  onChange={() => onSelectMode(m.id)}
                  className="accent-black"
                />
                <span>{m.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="pb-4">
        <button
          onClick={() => toggle("size")}
          className="w-full flex items-center justify-between text-sm font-semibold py-1"
        >
          <span>Size</span>
          {openSections.size ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {openSections.size && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {SIZES.map((sz) => (
              <button
                key={sz}
                onClick={() => onSelectSize(sz)}
                className={`py-1.5 text-xs font-medium rounded border transition ${
                  selectedSize === sz
                    ? "border-black bg-black text-white"
                    : "border-neutral-300 text-neutral-800 hover:border-black"
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
