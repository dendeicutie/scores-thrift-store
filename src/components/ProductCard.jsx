import React from "react";
import { Heart, MessageSquare } from "lucide-react";

export default function ProductCard({
  product,
  formatPrice,
  isWishlisted,
  onToggleWishlist,
  onSelectProduct,
  onMessageSeller,
}) {
  const eyebrow =
    product.mode === "bidding"
      ? "Live Bid"
      : product.mode === "wholesale"
      ? `Wholesale • ${product.moq} Pcs`
      : "Just In";

  const activePrice = product.mode === "bidding" ? product.currentBidPhp : product.pricePhp;

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] bg-[#F6F6F6] overflow-hidden mb-3">
        <img
          src={product.image}
          alt={product.alt}
          loading="lazy"
          onClick={() => onSelectProduct(product)}
          className="w-full h-full object-cover object-center cursor-pointer group-hover:scale-[1.03] transition duration-500"
        />

        <button
          aria-label="Save item"
          onClick={() => onToggleWishlist(product.id)}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 hover:bg-white shadow-sm"
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? "fill-black text-black" : "text-neutral-700"}`} />
        </button>

        <button
          onClick={() => onMessageSeller(product)}
          className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 text-xs font-semibold shadow-sm hover:bg-black hover:text-white"
        >
          <MessageSquare className="w-3.5 h-3.5" /> Ask Seller
        </button>
      </div>

      <span className="text-xs font-semibold text-[#9E3500] mb-0.5">{eyebrow}</span>
      <h2
        onClick={() => onSelectProduct(product)}
        className="text-sm font-semibold text-[#111111] cursor-pointer hover:underline"
      >
        {product.title}
      </h2>
      <p className="text-sm text-neutral-500">
        {product.subtitle} • {product.size}
      </p>
      <p className="text-xs text-neutral-400 mt-0.5">Seller: {product.sellerName}</p>
      <p className="text-sm font-semibold text-[#111111] mt-2">
        {product.mode === "bidding" ? `Current Bid: ${formatPrice(activePrice)}` : formatPrice(activePrice)}
      </p>
    </article>
  );
}
