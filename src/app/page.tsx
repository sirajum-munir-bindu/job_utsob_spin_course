"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import Header from "@/components/Header";
import RegistrationForm from "@/components/RegistrationForm";
import SpinWheel from "@/components/SpinWheel";
import ResultModal from "@/components/ResultModal";
import { Trophy } from "lucide-react";

export default function LandingPage() {
  const [participant, setParticipant] = useState<{
    id: string;
    fullName: string;
    email: string;
    phone: string;
  } | null>(null);

  const [spinResult, setSpinResult] = useState<{
    discountPercentage: number;
    studentName: string;
    spunAt: string;
  } | null>(null);

  const wheelSectionRef = useRef<HTMLDivElement | null>(null);

  const handleRegistrationSuccess = (regParticipant: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
  }) => {
    setParticipant(regParticipant);
    setTimeout(() => {
      wheelSectionRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleSpinComplete = (result: {
    discountPercentage: number;
    studentName: string;
    spunAt: string;
  }) => {
    setSpinResult(result);
  };

  return (
    <main className="relative min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between overflow-x-hidden">
      {/* Big Centered Transparent Background Image with 50% Opacity */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center select-none bg-center bg-no-repeat w-full h-full min-h-[100dvh]"
        style={{
          backgroundImage: "url('/bg-job-utsob-transparent.png')",
          backgroundSize: "clamp(950px, max(180vw, 100vh), 1400px)",
          backgroundPosition: "center center",
          opacity: 0.5,
        }}
      />

      {/* Top Navigation */}
      <div className="relative z-20">
        <Header />
      </div>

      {/* Main Interactive Stage */}
      <section className="relative z-10 px-4 py-8 sm:py-12 sm:px-6 lg:px-8 max-w-7xl mx-auto flex-1 flex flex-col items-center justify-center w-full">
        {/* Campaign Headline */}
        <div className="text-center mb-6 sm:mb-8 max-w-3xl px-4 animate-in fade-in slide-in-from-top-4 duration-500">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug">
            Spin করে জিতে নিন{" "}
            <span className="inline-block font-black">
              <span className="text-[#00A3E8]">skill</span>
              <span className="text-[#EE2726]">.</span>
              <span className="text-[#0047BA]">jobs</span>
            </span>{" "}
            এর যেকোনো কোর্সে{" "}
            <span className="text-[#EE2726] font-black">
              ৮০% পর্যন্ত ডিসকাউন্ট!
            </span>
          </h1>
        </div>

        {!participant ? (
          /* Step 1: Student Registration Form */
          <div className="w-full flex flex-col items-center justify-center">
            <RegistrationForm onSuccess={handleRegistrationSuccess} />
          </div>
        ) : (
          /* Step 2: The Interactive Spin Wheel */
          <div
            ref={wheelSectionRef}
            className="w-full flex flex-col items-center justify-center py-2 animate-in fade-in slide-in-from-bottom-6 duration-500"
          >
            <div className="w-full max-w-2xl rounded-3xl bg-white/90 backdrop-blur-md p-6 sm:p-10 shadow-2xl shadow-slate-200 border border-slate-200/90">
              <SpinWheel
                participant={participant}
                onSpinComplete={handleSpinComplete}
              />
            </div>
          </div>
        )}
      </section>

      {/* Winning Result Modal */}
      {spinResult && (
        <ResultModal
          discountPercentage={spinResult.discountPercentage}
          studentName={spinResult.studentName}
          spunAt={spinResult.spunAt}
          onClose={() => {
            setSpinResult(null);
            setParticipant(null);
            window.location.href = "/";
          }}
        />
      )}

      {/* Footer */}
      <footer className="relative z-20 border-t border-slate-200/80 bg-white/90 backdrop-blur-sm py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.webp"
              alt="skill.jobs"
              width={100}
              height={26}
              className="h-6 w-auto object-contain"
            />
            <span className="font-semibold text-slate-600">Course Discount Campaign</span>
          </div>
          <div>
            <span>All rights reserved. Secure student discount platform.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
