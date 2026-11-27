"use client";

import Link from "next/link";
import Image from "next/image";
import { Lock } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <Image
            src="/logo.webp"
            alt="skill.jobs"
            width={160}
            height={42}
            className="h-8 sm:h-9 w-auto object-contain transition-transform group-hover:scale-105"
            priority
          />
        </Link>

        {/* Campaign Live Badge */}
        <div className="hidden md:flex items-center rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-1 text-xs font-semibold text-blue-900 shadow-sm">
          <span>Official Discount Campaign • Guaranteed Offer</span>
        </div>

        {/* Right Action: Admin link */}
        <div className="flex items-center">
          <Link
            href="/admin/dashboard"
            title="Admin Portal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-300 bg-slate-100/90 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 active:scale-95 shadow-sm"
          >
            <Lock className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
