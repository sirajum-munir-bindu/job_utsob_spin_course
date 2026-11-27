"use client";

import { Award, Zap, CheckCircle2, Flame, Gift } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-8 pb-10 sm:pt-12 sm:pb-14">
      {/* Background Decorative Blobs */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-gradient-to-tr from-primary/15 via-secondary/20 to-accent/20 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 -right-20 -z-10 h-72 w-72 rounded-full bg-accent/15 blur-2xl" />

      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        {/* Top Tagline */}
        <div className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10 px-4 py-1.5 border border-primary/20 shadow-sm mb-4">
          <Flame className="h-4 w-4 text-orange-500 animate-bounce" />
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-800">
            Limited Time Campaign • One Spin Per Student
          </span>
        </div>

        {/* Main Headline */}
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
          Spin the Wheel & Win Your{" "}
          <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            Course Discount!
          </span>
        </h1>

        {/* Sub-headline */}
        <p className="mx-auto mt-4 max-w-2xl text-base sm:text-lg text-slate-600 sm:mt-5">
          Your chance to unlock{" "}
          <span className="font-bold text-secondary">Up to 80% Discount</span> on high-demand career skills, full-stack development, and professional certification programs.
        </p>

        {/* Trust Badges */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm font-medium text-slate-700">
          <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 shadow-sm border border-slate-200">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>100% Guaranteed Prize</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 shadow-sm border border-slate-200">
            <Zap className="h-4 w-4 text-amber-500" />
            <span>Instant Voucher Code</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1 shadow-sm border border-slate-200">
            <Award className="h-4 w-4 text-primary-light" />
            <span>Valid on All Courses</span>
          </div>
        </div>
      </div>
    </section>
  );
}
