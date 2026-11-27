import { UserCheck, Sparkles, CheckSquare, Gift, ShieldAlert } from "lucide-react";

export default function CampaignRules() {
  const steps = [
    {
      step: "01",
      title: "Register Details",
      desc: "Provide your name, email, and valid Bangladesh phone number.",
      icon: UserCheck,
      color: "bg-blue-500",
    },
    {
      step: "02",
      title: "Spin the Wheel",
      desc: "Click the SPIN button to trigger the animated prize wheel.",
      icon: Sparkles,
      color: "bg-purple-500",
    },
    {
      step: "03",
      title: "Unlock Discount",
      desc: "Win between 5% and 80% discount backed by our secure system.",
      icon: Gift,
      color: "bg-amber-500",
    },
    {
      step: "04",
      title: "Claim & Enroll",
      desc: "Copy your discount voucher and claim it with our admissions team.",
      icon: CheckSquare,
      color: "bg-emerald-500",
    },
  ];

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 border-t border-slate-200">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          How It Works
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Four simple steps to win and redeem your career course scholarship
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              className="relative rounded-2xl bg-white p-6 shadow-sm border border-slate-200/80 transition-all hover:shadow-md hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl text-white ${item.color} shadow-sm`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-2xl font-black text-slate-200">{item.step}</span>
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1">{item.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Rules Notice */}
      <div className="mt-8 rounded-xl bg-slate-100 p-4 border border-slate-200/90 text-xs text-slate-600 flex items-start gap-3">
        <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-slate-800">Campaign Terms & Conditions: </span>
          Each student is entitled to exactly one (1) spin. Multiple attempts with duplicate email or phone numbers are strictly prohibited and automatically blocked. Discounts cannot be transferred or exchanged for cash.
        </div>
      </div>
    </section>
  );
}
