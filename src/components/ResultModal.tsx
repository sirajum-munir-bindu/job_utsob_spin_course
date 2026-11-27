"use client";

import { useEffect, useState } from "react";
import { fireCelebrationConfetti } from "@/lib/confetti";
import { Award, Check, Copy, Home, X } from "lucide-react";

interface ResultModalProps {
  discountPercentage: number;
  studentName: string;
  spunAt: string;
  onClose?: () => void;
}

export default function ResultModal({
  discountPercentage,
  studentName,
  spunAt,
  onClose,
}: ResultModalProps) {
  const [copied, setCopied] = useState(false);

  // Generate an attractive student voucher code
  const voucherCode = `JU-${discountPercentage}OFF-${studentName
    .replace(/\s+/g, "")
    .slice(0, 3)
    .toUpperCase()}${new Date(spunAt).getTime().toString().slice(-4)}`;

  useEffect(() => {
    // Fire celebration confetti when result is unveiled
    fireCelebrationConfetti();
  }, []);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(voucherCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // clipboard fallback
    }
  };

  const handleGoHome = () => {
    if (onClose) {
      onClose();
    } else {
      window.location.href = "/";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white p-6 sm:p-8 text-center shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-300">
        {/* Top Cancel/Close Button */}
        <button
          type="button"
          onClick={handleGoHome}
          className="absolute top-4 right-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
          title="Cancel"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Decorative Top Gradient */}
        <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-[#00A3E8] via-[#EE2726] to-[#0047BA]" />

        {/* Celebration Trophy Icon */}
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 shadow-lg shadow-amber-500/30">
          <Award className="h-10 w-10 text-white animate-bounce-slight" />
        </div>

        {/* Winner Announcement */}
        <div className="mt-4">
          <span className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            CONGRATULATIONS!
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-black tracking-tight text-slate-900">
            You Have Won{" "}
            <span className="bg-gradient-to-r from-rose-600 via-amber-600 to-purple-600 bg-clip-text text-transparent">
              {discountPercentage}% OFF!
            </span>
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Your exclusive course discount has been unlocked for{" "}
            <span className="font-bold text-slate-900">{studentName}</span>.
          </p>
        </div>

        {/* Voucher Code Card */}
        <div className="my-6 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/70 p-4">
          <div className="text-[11px] font-semibold text-amber-800 uppercase tracking-wider">
            Your Official Discount Voucher
          </div>
          <div className="mt-1 flex items-center justify-center gap-2">
            <code className="rounded-lg bg-white px-3 py-1.5 font-mono text-base sm:text-lg font-black text-slate-900 border border-amber-200 shadow-sm">
              {voucherCode}
            </code>
            <button
              type="button"
              onClick={handleCopyCode}
              title="Copy Voucher Code"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800 active:scale-95"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
          <div className="mt-2 text-[11px] text-amber-700">
            Valid for all career courses • Redeem within 48 hours
          </div>
        </div>

        {/* Action Buttons: Go to Home Page & Cancel */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleGoHome}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0047BA] via-[#0070D0] to-[#00A3E8] px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-blue-600/25 transition hover:shadow-blue-600/40 hover:scale-[1.01] active:scale-[0.99]"
          >
            <Home className="h-4 w-4" />
            <span>Go to Home Page</span>
          </button>

          <button
            type="button"
            onClick={handleGoHome}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-slate-700 transition pt-1"
          >
            <span>Cancel</span>
          </button>
        </div>
      </div>
    </div>
  );
}
