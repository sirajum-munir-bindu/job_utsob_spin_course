"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { StudentRegistrationSchema, StudentRegistrationInput } from "@/lib/validation";
import { User, Mail, Phone, ArrowRight, Loader2, AlertCircle, ShieldAlert, CheckCircle } from "lucide-react";

interface RegistrationFormProps {
  onSuccess: (participant: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
  }) => void;
}

interface AlreadySpunInfo {
  email: string;
  discountPercentage: number;
  studentName?: string;
}

export default function RegistrationForm({ onSuccess }: RegistrationFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [alreadySpun, setAlreadySpun] = useState<AlreadySpunInfo | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StudentRegistrationInput>({
    resolver: zodResolver(StudentRegistrationSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
    },
  });

  const onSubmit = async (data: StudentRegistrationInput) => {
    setIsSubmitting(true);
    setServerError(null);
    setAlreadySpun(null);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        if (result.hasSpun) {
          setAlreadySpun({
            email: result.email || data.email,
            discountPercentage: result.discountPercentage,
            studentName: result.studentName || data.fullName,
          });
        } else {
          setServerError(result.error || "Failed to register. Please try again.");
        }
        setIsSubmitting(false);
        return;
      }

      onSuccess(result.participant);
    } catch {
      setServerError("Network error. Please check your connection and retry.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="relative overflow-hidden rounded-3xl bg-white/90 backdrop-blur-md p-6 sm:p-8 shadow-xl shadow-slate-200/80 border border-slate-200/90">
        {/* Decorative Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#00A3E8] via-[#EE2726] to-[#0047BA]" />

        <div className="text-center mb-6">
          <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary mb-2">
            STUDENT ENTRY
          </span>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Student Registration
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Enter your contact details to spin and claim your course discount
          </p>
        </div>

        {/* Dedicated "Second Chance Denied" Alert Card */}
        {alreadySpun && (
          <div className="mb-6 rounded-2xl border-2 border-amber-400 bg-amber-50/90 p-4 text-center shadow-sm animate-in fade-in zoom-in-95 duration-200">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-amber-200 text-amber-900 mb-2.5">
              <ShieldAlert className="h-6 w-6 text-amber-700" />
            </div>
            <h4 className="text-sm font-extrabold text-amber-950 uppercase tracking-wide">
              Second Chance Not Allowed
            </h4>
            <p className="mt-1.5 text-xs text-amber-900 leading-relaxed">
              The email <strong className="underline text-slate-900">{alreadySpun.email}</strong> has already spun the wheel and won a{" "}
              <strong className="text-rose-600 font-black">{alreadySpun.discountPercentage}% OFF</strong> discount voucher.
            </p>
            <div className="mt-3 rounded-xl bg-white/90 p-2 text-[11px] font-semibold text-slate-700 border border-amber-200/80">
              🚫 Each email address can spin the wheel strictly only once.
            </div>
          </div>
        )}

        {serverError && !alreadySpun && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700 flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
            <div className="leading-snug">{serverError}</div>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <User className="h-4 w-4" />
              </div>
              <input
                type="text"
                placeholder="e.g. Tanvir Hasan"
                {...register("fullName")}
                className={`w-full rounded-xl border bg-slate-50/50 py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition ${
                  errors.fullName
                    ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                    : "border-slate-200 focus:border-primary focus:ring-primary/20"
                }`}
              />
            </div>
            {errors.fullName && (
              <p className="mt-1 text-[11px] text-red-600">{errors.fullName.message}</p>
            )}
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Mail className="h-4 w-4" />
              </div>
              <input
                type="email"
                placeholder="student@example.com"
                {...register("email")}
                className={`w-full rounded-xl border bg-slate-50/50 py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition ${
                  errors.email
                    ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                    : "border-slate-200 focus:border-primary focus:ring-primary/20"
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-[11px] text-red-600">{errors.email.message}</p>
            )}
          </div>

          {/* Bangladesh Phone Number */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Bangladesh Phone Number <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Phone className="h-4 w-4" />
              </div>
              <input
                type="tel"
                placeholder="01712345678"
                {...register("phone")}
                className={`w-full rounded-xl border bg-slate-50/50 py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition ${
                  errors.phone
                    ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                    : "border-slate-200 focus:border-primary focus:ring-primary/20"
                }`}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Format: 017XXXXXXXX or +88017XXXXXXXX
            </p>
            {errors.phone && (
              <p className="mt-0.5 text-[11px] text-red-600">{errors.phone.message}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="group relative mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0047BA] via-[#0070D0] to-[#00A3E8] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition-all hover:shadow-blue-600/40 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Checking Database...</span>
              </>
            ) : (
              <>
                <span>Unlock Spin Wheel</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        {/* Footer reassurance */}
        <div className="mt-5 flex items-center justify-center gap-2 text-center text-[11px] text-slate-400">
          <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
          <span>Strict policy: 1 spin per student & email address.</span>
        </div>
      </div>
    </div>
  );
}
