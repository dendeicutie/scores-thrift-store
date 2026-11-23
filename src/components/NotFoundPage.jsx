import React from "react";

export default function NotFoundPage({ onGoHome }) {
  return (
    <div className="max-w-lg mx-auto py-24 px-4 text-center space-y-4">
      <p className="text-xs font-bold uppercase tracking-widest text-[#9E3500]">Error 404</p>
      <h1 className="text-3xl font-extrabold">Archive Piece Not Found</h1>
      <p className="text-sm text-neutral-600">
        The slug you requested has either been sold, moved via 301 redirect, or does not exist.
      </p>
      <button onClick={onGoHome} className="px-6 py-2.5 rounded-full bg-black text-white text-sm font-semibold">
        Return to Storefront
      </button>
    </div>
  );
}
