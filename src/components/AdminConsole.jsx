import React from "react";
import { ShieldAlert, Check, X, Power } from "lucide-react";

export default function AdminConsole({
  currentUser,
  users,
  products,
  tickets,
  adminOnline,
  onToggleAdminOnline,
  onApproveSeller,
  onModerateProduct,
}) {
  if (currentUser.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto my-20 p-8 border border-red-200 bg-red-50/50 rounded-xl text-center space-y-2">
        <ShieldAlert className="w-10 h-10 mx-auto text-red-600" />
        <h1 className="text-xl font-bold text-red-900">403 — Protected Admin Route</h1>
        <p className="text-sm text-red-700">
          Unauthorized access blocked. Switch to the Admin role in the top bar to inspect moderation queues.
        </p>
      </div>
    );
  }

  const pendingSellers = users.filter((u) => u.role === "seller" && u.sellerStatus === "pending");
  const pendingProducts = products.filter((p) => p.approvalStatus === "pending");

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-10 py-10 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl font-bold">Admin Moderation & Operations Console</h1>
          <p className="text-sm text-neutral-500">
            Verify seller KYC applications, approve storefront posts, and control AI fallback availability.
          </p>
        </div>

        <button
          onClick={onToggleAdminOnline}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition ${
            adminOnline ? "bg-emerald-600 text-white" : "bg-amber-500 text-black"
          }`}
        >
          <Power className="w-4 h-4" />
          {adminOnline ? "Status: ONLINE (Live Support)" : "Status: OFFLINE (AI Concierge Active)"}
        </button>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Pending Seller Applications ({pendingSellers.length})</h2>
        {pendingSellers.length === 0 ? (
          <p className="text-sm text-neutral-500 bg-[#F9F9F9] p-4 rounded-lg">No pending seller accounts.</p>
        ) : (
          <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-xl">
            {pendingSellers.map((seller) => (
              <div key={seller.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-bold">{seller.name}</p>
                  <p className="text-xs text-neutral-500">{seller.email} • Verified Email</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onApproveSeller(seller.id, "approved")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-black text-white text-xs font-semibold"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve Seller
                  </button>
                  <button
                    onClick={() => onApproveSeller(seller.id, "rejected")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-neutral-300 text-xs font-semibold hover:border-red-600 hover:text-red-600"
                  >
                    <X className="w-3.5 h-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Pending Product Posts ({pendingProducts.length})</h2>
        {pendingProducts.length === 0 ? (
          <p className="text-sm text-neutral-500 bg-[#F9F9F9] p-4 rounded-lg">All submitted listings have been reviewed.</p>
        ) : (
          <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-xl">
            {pendingProducts.map((item) => (
              <div key={item.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img src={item.image} alt={item.alt} className="w-14 h-16 object-cover rounded bg-neutral-100" />
                  <div>
                    <span className="text-[11px] font-bold uppercase text-[#9E3500]">{item.mode}</span>
                    <p className="text-sm font-bold">{item.title}</p>
                    <p className="text-xs text-neutral-500">
                      By {item.sellerName} • ₱{item.pricePhp.toLocaleString()} • {item.condition}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onModerateProduct(item.id, "approved")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-black text-white text-xs font-semibold"
                  >
                    <Check className="w-3.5 h-3.5" /> Publish Live
                  </button>
                  <button
                    onClick={() => onModerateProduct(item.id, "rejected")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-neutral-300 text-xs font-semibold hover:border-red-600 hover:text-red-600"
                  >
                    <X className="w-3.5 h-3.5" /> Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Customer & Seller Inquiries ({tickets.length})</h2>
        <div className="divide-y divide-neutral-200 border border-neutral-200 rounded-xl">
          {tickets.length === 0 ? (
            <p className="text-sm text-neutral-500 p-4">No escalated inquiries yet.</p>
          ) : (
            tickets.map((t, idx) => (
              <div key={idx} className="p-4 text-sm">
                <p className="font-bold">{t.sender} — {t.subject}</p>
                <p className="text-neutral-600 mt-1">{t.message}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
