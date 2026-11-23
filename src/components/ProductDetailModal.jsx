import React, { useState, useEffect } from "react";
import { X, ShieldCheck, MessageSquare, Gavel, Package } from "lucide-react";
import { checkRateLimit } from "../utils/security";

export default function ProductDetailModal({
  product,
  onClose,
  formatPrice,
  onAddToBag,
  onPlaceBid,
  onMessageSeller,
}) {
  const [bidAmount, setBidAmount] = useState(0);
  const [bidError, setBidError] = useState("");

  useEffect(() => {
    if (product) {
      setBidAmount((product.currentBidPhp || product.pricePhp) + (product.minIncrementPhp || 100));
      setBidError("");
    }
  }, [product]);

  if (!product) return null;

  const handleBidSubmit = (e) => {
    e.preventDefault();
    const rate = checkRateLimit("place-bid", 8, 60000);
    if (!rate.allowed) {
      setBidError(`Too many bids. Wait ${rate.retryAfterSec}s.`);
      return;
    }
    const minValid = product.currentBidPhp + product.minIncrementPhp;
    if (Number(bidAmount) < minValid) {
      setBidError(`Minimum valid bid is ${formatPrice(minValid)}.`);
      return;
    }
    setBidError("");
    onPlaceBid(product.id, Number(bidAmount));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white max-w-3xl w-full rounded-xl overflow-hidden grid md:grid-cols-2 shadow-2xl relative">
        <button
          aria-label="Close modal"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-neutral-100 hover:bg-neutral-200 z-10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="bg-[#F6F6F6] aspect-[4/5]">
          <img src={product.image} alt={product.alt} className="w-full h-full object-cover" />
        </div>

        <div className="p-6 md:p-8 flex flex-col justify-between space-y-5">
          <div>
            <p className="text-xs text-neutral-400 mb-2">
              Archive / {product.category} / {product.slug}
            </p>
            <span className="text-xs font-bold uppercase tracking-wider text-[#9E3500]">
              {product.mode} • {product.condition}
            </span>
            <h2 className="text-2xl font-bold mt-1">{product.title}</h2>
            <p className="text-sm text-neutral-500 mt-1">
              Size {product.size} • Verified Seller: {product.sellerName}
            </p>

            <p className="text-xl font-bold mt-4">
              {product.mode === "bidding"
                ? `Current Highest Bid: ${formatPrice(product.currentBidPhp)}`
                : formatPrice(product.pricePhp)}
            </p>
            {product.mode === "wholesale" && (
              <p className="text-xs text-neutral-600 mt-1 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" /> Minimum Order: {product.moq} pieces (
                {formatPrice(Math.round(product.pricePhp / product.moq))} / pc)
              </p>
            )}

            <p className="text-sm text-neutral-700 leading-relaxed mt-4">{product.description}</p>
          </div>

          <div className="space-y-3 pt-4 border-t border-neutral-200">
            {product.mode === "bidding" ? (
              <form onSubmit={handleBidSubmit} className="space-y-2">
                <label className="block text-xs font-semibold text-neutral-700">
                  Enter Bid in PHP (Min increment: {formatPrice(product.minIncrementPhp)})
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    className="flex-1 border border-neutral-300 rounded-full px-4 py-2.5 text-sm font-semibold"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-black text-white text-sm font-semibold hover:bg-neutral-800 inline-flex items-center gap-1.5"
                  >
                    <Gavel className="w-4 h-4" /> Place Bid
                  </button>
                </div>
                {bidError && <p className="text-xs text-red-600 font-medium">{bidError}</p>}
              </form>
            ) : (
              <button
                onClick={() => {
                  onAddToBag(product);
                  onClose();
                }}
                className="w-full py-3 rounded-full bg-black text-white text-sm font-semibold hover:bg-neutral-800"
              >
                Add to Bag
              </button>
            )}

            <button
              onClick={() => {
                onClose();
                onMessageSeller(product);
              }}
              className="w-full py-2.5 rounded-full border border-neutral-300 hover:border-black text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" /> Contact {product.sellerName}
            </button>

            <p className="text-[11px] text-neutral-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              Protected by Scores Escrow. Funds release only after delivery verification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
