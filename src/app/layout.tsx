import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Course Discount Spin Wheel | Win Up to 80% OFF!",
  description:
    "Spin the promotional wheel to win guaranteed discounts on premium career and professional courses. Limited time opportunity!",
  keywords: ["Course Discount", "Spin Wheel", "Job Utsob", "Promotional Offer", "Student Discount"],
  openGraph: {
    title: "Course Discount Spin Wheel - Win Up to 80% OFF!",
    description: "Submit your details and spin the wheel to unlock your exclusive course discount voucher.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans bg-slate-50 text-slate-900 selection:bg-primary-light selection:text-white">
        {children}
      </body>
    </html>
  );
}
