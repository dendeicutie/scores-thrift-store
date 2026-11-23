import React, { useState } from "react";
import { Upload, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { sanitizeInput, checkRateLimit, toSlug } from "../utils/security";
import { validateAndCompressToWebP } from "../utils/imageUtils";

export default function SellerStudio({ currentUser, products, onCreateProduct }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Jackets");
  const [mode, setMode] = useState("retail");
  const [pricePhp, setPricePhp] = useState("");
  const [moq, setMoq] = useState(20);
  const [minIncrementPhp, setMinIncrementPhp] = useState(150);
  const [size, setSize] = useState("L");
  const [condition, setCondition] = useState("Grade A (9/10)");
  const [description, setDescription] = useState("");
  const [altText, setAltText] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [statusMsg, setStatusMsg] = useState({ type: "", text: "" });

  if (currentUser.role !== "seller" || currentUser.sellerStatus !== "approved") {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 border border-neutral-200 rounded-xl text-center space-y-3">
        <Clock className="w-10 h-10 mx-auto text-amber-600" />
        <h1 className="text-2xl font-bold">Seller Verification Required</h1>
        <p className="text-sm text-neutral-600">
          Your seller account status is currently{" "}
          <strong className="uppercase">{currentUser.sellerStatus}</strong>. An Admin must approve
          your storefront credentials before you can publish Retail, Wholesale, or Bidding posts.
        </p>
      </div>
    );
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const webpDataUrl = await validateAndCompressToWebP(file);
      setImagePreview(webpDataUrl);
      setStatusMsg({ type: "ok", text: "Image validated & compressed to WebP." });
    } catch (err) {
      setStatusMsg({ type: "err", text: err.message });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const rate = checkRateLimit("create-listing", 5, 60000);
    if (!rate.allowed) {
      setStatusMsg({ type: "err", text: `Rate limit reached. Retry in ${rate.retryAfterSec}s.` });
      return;
    }

    const cleanTitle = sanitizeInput(title);
    const cleanDesc = sanitizeInput(description);
    const cleanAlt = sanitizeInput(altText);

    if (!cleanTitle || !pricePhp || Number(pricePhp) <= 0 || !cleanAlt) {
      setStatusMsg({ type: "err", text: "Please complete all fields including SEO image alt text." });
      return;
    }

    const newItem = {
      id: `p-${Date.now()}`,
      slug: toSlug(cleanTitle),
      title: cleanTitle,
      subtitle:
        mode === "wholesale"
          ? "Wholesale Curated Box"
          : mode === "bidding"
          ? "Live Auction Piece"
          : `Archive ${category}`,
      category,
      mode,
      pricePhp: Number(pricePhp),
      ...(mode === "wholesale" ? { moq: Number(moq) } : {}),
      ...(mode === "bidding"
        ? {
            currentBidPhp: Number(pricePhp),
            minIncrementPhp: Number(minIncrementPhp),
            endsAt: Date.now() + 1000 * 60 * 60 * 12,
          }
        : {}),
      condition,
      size: sanitizeInput(size),
      sellerId: currentUser.id,
      sellerName: currentUser.name,
      approvalStatus: "pending",
      image:
        imagePreview ||
        "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80",
      alt: cleanAlt,
      description: cleanDesc || "Authenticated archive piece submitted for moderation.",
    };

    onCreateProduct(newItem);
    setTitle("");
    setPricePhp("");
    setDescription("");
    setAltText("");
    setImagePreview("");
    setStatusMsg({
      type: "ok",
      text: "Listing submitted! Routed to Admin Moderation Queue for approval before going live.",
    });
  };

  const myListings = products.filter((p) => p.sellerId === currentUser.id);

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-10 py-10 space-y-10">
      <div>
        <h1 className="text-2xl font-bold">Seller Studio — {currentUser.name}</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Submit Retail, Wholesale, or Bidding listings. All posts require Admin sign-off prior to storefront publication.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6 bg-[#F9F9F9] p-6 rounded-xl border border-neutral-200">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Listing Mode</label>
            <div className="grid grid-cols-3 gap-2">
              {["retail", "wholesale", "bidding"].map((m) => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setMode(m)}
                  className={`py-2 rounded-lg text-xs font-bold uppercase border ${
                    mode === m ? "bg-black text-white border-black" : "bg-white border-neutral-300"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Item Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 1994 Washed Canvas Work Jacket"
              className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm bg-white"
              >
                <option>Jackets</option>
                <option>Tops & T-Shirts</option>
                <option>Hoodies & Sweatshirts</option>
                <option>Trousers</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                {mode === "bidding" ? "Starting Bid (PHP)" : mode === "wholesale" ? "Lot Price (PHP)" : "Price (PHP)"}
              </label>
              <input
                type="number"
                value={pricePhp}
                onChange={(e) => setPricePhp(e.target.value)}
                placeholder="2500"
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm bg-white"
              />
            </div>
          </div>

          {mode === "wholesale" && (
            <div>
              <label className="block text-xs font-semibold mb-1">Minimum Order Quantity (Pieces)</label>
              <input
                type="number"
                value={moq}
                onChange={(e) => setMoq(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm bg-white"
              />
            </div>
          )}

          {mode === "bidding" && (
            <div>
              <label className="block text-xs font-semibold mb-1">Minimum Bid Increment (PHP)</label>
              <input
                type="number"
                value={minIncrementPhp}
                onChange={(e) => setMinIncrementPhp(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm bg-white"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Size / Range</label>
              <input
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Condition Grade</label>
              <input
                type="text"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm bg-white"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Upload Photo (Auto-WebP Compressed)</label>
              <label className="flex items-center justify-center gap-2 border-2 border-dashed border-neutral-300 rounded-lg p-4 bg-white cursor-pointer hover:border-black text-xs font-medium">
                <Upload className="w-4 h-4" />
                <span>{imagePreview ? "WebP Image Ready" : "Select JPEG / PNG / WebP (Max 5MB)"}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">SEO Image Alt Text (Required)</label>
              <input
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Describe garment color, fabric, and cut for accessibility & SEO"
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Garment Notes & Measurements</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Pit-to-pit, length, fabric weight, flaws..."
                className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm bg-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            {statusMsg.text && (
              <p className={`text-xs font-medium flex items-center gap-1.5 ${statusMsg.type === "err" ? "text-red-600" : "text-emerald-700"}`}>
                {statusMsg.type === "err" ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                {statusMsg.text}
              </p>
            )}
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-black text-white text-sm font-semibold hover:bg-neutral-800"
            >
              Submit Listing for Admin Review
            </button>
          </div>
        </div>
      </form>

      <div>
        <h2 className="text-lg font-bold mb-3">Your Submitted Listings ({myListings.length})</h2>
        <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-xl overflow-hidden">
          {myListings.map((item) => (
            <div key={item.id} className="p-4 flex items-center justify-between gap-4 bg-white">
              <div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-neutral-500 uppercase">
                  {item.mode} • ₱{item.pricePhp.toLocaleString()}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  item.approvalStatus === "approved"
                    ? "bg-emerald-100 text-emerald-800"
                    : item.approvalStatus === "rejected"
                    ? "bg-red-100 text-red-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {item.approvalStatus}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
