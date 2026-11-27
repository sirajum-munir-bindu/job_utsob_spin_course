"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { DISCOUNT_SEGMENTS } from "@/config/discounts";
import { soundManager } from "@/lib/sound";
import { Volume2, VolumeX, Loader2 } from "lucide-react";

interface SpinWheelProps {
  participant: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
  };
  onSpinComplete: (result: {
    discountPercentage: number;
    studentName: string;
    spunAt: string;
  }) => void;
}

export default function SpinWheel({ participant, onSpinComplete }: SpinWheelProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [hasSpunLocal, setHasSpunLocal] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const wheelRef = useRef<SVGSVGElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const totalSegments = DISCOUNT_SEGMENTS.length;
  const anglePerSegment = 360 / totalSegments; // 36°

  // Pre-calculate SVG paths for all 10 segments
  // Center is (250, 250), radius is 230
  const segmentsData = useMemo(() => {
    const cx = 250;
    const cy = 250;
    const r = 230;

    return DISCOUNT_SEGMENTS.map((segment, index) => {
      // Slices start from index 0
      const startAngleDeg = index * anglePerSegment;
      const endAngleDeg = (index + 1) * anglePerSegment;
      const midAngleDeg = startAngleDeg + anglePerSegment / 2;

      // Convert degrees to radians (0° is at 12 o'clock / -90° in standard SVG coordinates)
      const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;

      const x1 = cx + r * Math.cos(toRad(startAngleDeg));
      const y1 = cy + r * Math.sin(toRad(startAngleDeg));
      const x2 = cx + r * Math.cos(toRad(endAngleDeg));
      const y2 = cy + r * Math.sin(toRad(endAngleDeg));

      // SVG Arc path
      const largeArcFlag = anglePerSegment > 180 ? 1 : 0;
      const pathData = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

      // Text position along radius
      const textRadius = 150;
      const tx = cx + textRadius * Math.cos(toRad(midAngleDeg));
      const ty = cy + textRadius * Math.sin(toRad(midAngleDeg));

      return {
        ...segment,
        pathData,
        tx,
        ty,
        midAngleDeg,
      };
    });
  }, [anglePerSegment]);

  // Outer decorative LED lights around perimeter
  const bulbs = useMemo(() => {
    const totalBulbs = 24;
    const cx = 250;
    const cy = 250;
    const r = 240;

    return Array.from({ length: totalBulbs }).map((_, i) => {
      const angle = (i * 360) / totalBulbs;
      const rad = ((angle - 90) * Math.PI) / 180;
      const bx = cx + r * Math.cos(rad);
      const by = cy + r * Math.sin(rad);
      return { id: i, bx, by, isOdd: i % 2 !== 0 };
    });
  }, []);

  const toggleSound = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  };

  const handleSpinClick = async () => {
    if (isSpinning || hasSpunLocal) return;

    setIsSpinning(true);
    setErrorMessage(null);

    try {
      // Call backend to select winning discount securely
      const response = await fetch("/api/spin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId: participant.id }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error || "Unable to process spin. Please try again.");
        setIsSpinning(false);
        if (data.hasSpun) {
          setHasSpunLocal(true);
        }
        return;
      }

      const { targetRotation, winningDiscount, studentName, spunAt } = data;

      // Realistic deceleration physics simulation
      const startTime = performance.now();
      const spinDuration = 5500; // 5.5 seconds
      const initialRotation = rotation % 360;
      const totalDistance = targetRotation;
      let lastTickAngle = 0;

      // Custom deceleration curve (ease-out cubic / quintic)
      const easeOutCustom = (t: number) => {
        return 1 - Math.pow(1 - t, 4.2);
      };

      const animate = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / spinDuration, 1);
        const easedProgress = easeOutCustom(progress);

        const currentAngle = initialRotation + totalDistance * easedProgress;
        setRotation(currentAngle);

        // Play ticking sound whenever a segment line passes top pointer (every 36 degrees)
        if (Math.abs(currentAngle - lastTickAngle) >= anglePerSegment) {
          soundManager.playTick();
          lastTickAngle = currentAngle;
        }

        if (progress < 1) {
          animationFrameRef.current = requestAnimationFrame(animate);
        } else {
          // Spin complete!
          setIsSpinning(false);
          setHasSpunLocal(true);
          soundManager.playVictory();

          setTimeout(() => {
            onSpinComplete({
              discountPercentage: winningDiscount,
              studentName,
              spunAt,
            });
          }, 600);
        }
      };

      animationFrameRef.current = requestAnimationFrame(animate);
    } catch {
      setErrorMessage("Network error during spin. Please check connection.");
      setIsSpinning(false);
    }
  };

  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center">
      {/* Student Greeting */}
      <div className="mb-4 text-center">
        <span className="inline-flex items-center rounded-full bg-secondary/10 px-3.5 py-1 text-xs font-semibold text-secondary">
          Welcome, {participant.fullName}!
        </span>
        <h3 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
          Tap the Center Button to Spin
        </h3>
      </div>

      {errorMessage && (
        <div className="mb-4 max-w-md rounded-xl border border-red-200 bg-red-50 p-3 text-center text-xs text-red-700">
          {errorMessage}
        </div>
      )}

      {/* Wheel Wrapper */}
      <div className="relative flex items-center justify-center p-2 sm:p-4">
        {/* Top Fixed Pointer Arrow */}
        <div className="absolute -top-3 z-30 flex flex-col items-center drop-shadow-xl">
          <div className="h-0 w-0 border-x-[16px] border-x-transparent border-t-[28px] border-t-amber-400 filter drop-shadow(0 4px 6px rgba(0,0,0,0.3))" />
          <div className="-mt-7 h-3 w-3 rounded-full bg-amber-200 border-2 border-amber-600 shadow-inner" />
        </div>

        {/* Circular Wheel Canvas / SVG */}
        <div className="relative h-[330px] w-[330px] sm:h-[440px] sm:w-[440px] rounded-full wheel-glow-effect">
          <svg
            ref={wheelRef}
            viewBox="0 0 500 500"
            className="h-full w-full select-none"
            style={{
              transform: `rotate(${rotation}deg)`,
              transformOrigin: "center center",
              willChange: "transform",
            }}
          >
            <defs>
              {/* Outer Golden Metallic Rim Gradient */}
              <radialGradient id="outerRim" cx="50%" cy="50%" r="50%">
                <stop offset="90%" stopColor="#1e293b" />
                <stop offset="95%" stopColor="#d97706" />
                <stop offset="100%" stopColor="#f59e0b" />
              </radialGradient>
              <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
            </defs>

            {/* Outer Rim Ring */}
            <circle cx="250" cy="250" r="248" fill="url(#outerRim)" stroke="#facc15" strokeWidth="4" />

            {/* Decorative Bulbs around Rim */}
            {bulbs.map((b) => (
              <circle
                key={b.id}
                cx={b.bx}
                cy={b.by}
                r="5"
                fill={b.isOdd ? "#fef08a" : "#ffffff"}
                stroke="#d97706"
                strokeWidth="1.5"
                className={b.isOdd ? "bulb-animated" : ""}
              />
            ))}

            {/* Wheel Segments */}
            {segmentsData.map((seg) => (
              <g key={seg.id}>
                {/* Segment Wedge */}
                <path
                  d={seg.pathData}
                  fill={seg.color}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                />

                {/* Segment Text Label */}
                <text
                  x={seg.tx}
                  y={seg.ty}
                  fill={seg.textColor}
                  fontSize="21"
                  fontWeight="900"
                  fontFamily="Inter, system-ui, sans-serif"
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`rotate(${seg.midAngleDeg + 90}, ${seg.tx}, ${seg.ty})`}
                  style={{
                    filter: "drop-shadow(0 2px 3px rgba(0,0,0,0.45))",
                  }}
                >
                  {seg.label}
                </text>
              </g>
            ))}

            {/* Inner Golden Border */}
            <circle cx="250" cy="250" r="54" fill="none" stroke="url(#goldGradient)" strokeWidth="4" />
          </svg>

          {/* Center SPIN Button (Fixed in place, not rotating with wheel) */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <button
              type="button"
              onClick={handleSpinClick}
              disabled={isSpinning || hasSpunLocal}
              className={`pointer-events-auto flex h-20 w-20 sm:h-24 sm:w-24 flex-col items-center justify-center rounded-full border-4 border-amber-300 bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 text-slate-950 font-black shadow-2xl transition-transform active:scale-95 ${
                isSpinning
                  ? "opacity-90 cursor-not-allowed scale-95"
                  : hasSpunLocal
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:scale-105 animate-pulse-slow cursor-pointer"
              }`}
              style={{
                boxShadow: "0 0 25px rgba(245, 158, 11, 0.7), inset 0 2px 4px rgba(255, 255, 255, 0.8)",
              }}
            >
              {isSpinning ? (
                <Loader2 className="h-7 w-7 animate-spin text-slate-900" />
              ) : hasSpunLocal ? (
                <span className="text-[11px] font-extrabold uppercase">SPUN</span>
              ) : (
                <>
                  <span className="text-xs sm:text-sm tracking-wider font-extrabold text-slate-900 uppercase">
                    SPIN
                  </span>
                  <span className="text-[9px] font-bold text-amber-950 uppercase -mt-0.5">
                    NOW
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Control Bar: Audio Mute & Instructions */}
      <div className="mt-6 flex items-center gap-4 text-xs text-slate-500">
        <button
          type="button"
          onClick={toggleSound}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-slate-700 shadow-sm transition hover:bg-slate-100"
        >
          {isMuted ? (
            <>
              <VolumeX className="h-3.5 w-3.5 text-red-500" />
              <span>Sound Off</span>
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>Sound On</span>
            </>
          )}
        </button>

        <span>Single spin strictly enforced • Verified winning result</span>
      </div>
    </div>
  );
}
