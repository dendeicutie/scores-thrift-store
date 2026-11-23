import React, { useState } from "react";
import { X, Trash2, CheckCircle2 } from "lucide-react";

export default function BagDrawer({ open, onClose, bag, onRemoveItem, onClearBag, formatPrice }) {
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  if (!open) return null;
  const totalPhp = bag.reduce((sum, item) => sum + item.pricePhp, 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
      <div className="w-full max-w-md bg-white h-full p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
            <h2 className="text-lg font-bold">Shopping Bag ({bag.length})</h2>
            <button onClick={() => { setCheckedOut(false); onClose(); }} aria-label="Close bag"><X className="w-5 h-5" /></button>
          </div>

          {checkedOut ? (
            <div className="py-16 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600" />
              <h3 className="text-lg font-bold">Escrow Order Confirmed</h3>
              <p className="text-sm text-neutral-600">
                Your funds are held safely in Scores Escrow until you confirm item condition upon arrival.
              </p>
            </div>
          ) : bag.length === 0 ? (
            <p className="py-12 text-sm text-neutral-500 text-center">Your bag is currently empty.</p>
          ) : (
            <div className="divide-y divide-neutral-200 max-h-[55vh] overflow-y-auto mt-2">
              {bag.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="py-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.alt} className="w-14 h-16 object-cover bg-neutral-100" />
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="text-xs text-neutral-500 uppercase">{item.mode} • {formatPrice(item.pricePhp)}</p>
                    </div>
                  </div>
                  <button onClick={() => onRemoveItem(idx)} aria-label="Remove item" className="text-neutral-400 hover:text-black">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {bag.length > 0 && !checkedOut && (
          <div className="pt-4 border-t border-neutral-200 space-y-4">
            <div className="flex justify-between text-base font-bold">
              <span>Total</span>
              <span>{formatPrice(totalPhp)}</span>
            </div>

            <label className="flex items-start gap-2 text-xs text-neutral-600 cursor-pointer">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                className="mt-0.5 accent-black"
              />
              <span>
                I agree to the Scores Terms & Conditions, Escrow 72-hour inspection rules, and final sale grading policy.
              </span>
            </label>

            <button
              disabled={!agreedTerms}
              onClick={() => {
                setCheckedOut(true);
                onClearBag();
              }}
              className="w-full py-3 rounded-full bg-black text-white text-sm font-semibold disabled:opacity-40"
            >
              Checkout with Escrow Protection
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
