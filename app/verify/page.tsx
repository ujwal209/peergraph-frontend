"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Library, ShieldCheck, ArrowRight, MailCheck } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { toast } from "sonner";
import { verifyEmailOTP, verifyResetOTP } from "@/app/actions/auth";

function VerifyContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get("email") || "";
  const type = (searchParams.get("type") as "signup" | "recovery") || "signup";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!email) {
      toast.error("Email missing for verification");
      router.push("/signup");
    }
  }, [email, router]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) { toast.error("Please enter a valid 6-digit code"); return; }
    setLoading(true);
    try {
      const result = type === "signup"
        ? await verifyEmailOTP(email, otp)
        : await verifyResetOTP(email, otp);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success(type === "signup" ? "Email verified! Setting up your account…" : "Identity confirmed!");
      }
    } catch {
      toast.error("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isSignup = type === "signup";

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row overflow-hidden">

      {/* ── LEFT PANEL ── */}
      <div className="relative hidden md:flex md:w-[55%] bg-zinc-950 items-center justify-center p-12 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2000"
          alt="Security"
          className="absolute inset-0 w-full h-full object-cover opacity-10 grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#00BC7D]/15 via-zinc-950/80 to-zinc-950" />
        <div className="absolute bottom-1/4 right-0 w-[350px] h-[350px] bg-[#00BC7D]/10 rounded-full blur-[100px] pointer-events-none" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="relative z-10 max-w-lg">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 mb-16"
          >
            <div className="w-10 h-10 rounded-xl bg-[#00BC7D] flex items-center justify-center text-white shadow-[0_0_20px_rgba(0,188,125,0.4)]">
              <Library className="w-5 h-5" />
            </div>
            <span className="text-2xl font-black tracking-tighter uppercase text-white">PeerGraph</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <h1 className="text-6xl md:text-7xl font-black tracking-tighter leading-[0.9] text-white mb-6 uppercase">
              One last<br />
              <span className="text-[#00BC7D]">step.</span>
            </h1>
            <p className="text-lg text-zinc-400 font-medium leading-relaxed mb-12 max-w-md">
              {isSignup
                ? "We sent a 6-digit code to confirm your email. Enter it to activate your account and start studying."
                : "Enter the 6-digit code we sent to verify it's really you before resetting your password."}
            </p>

            <div className="flex items-center gap-4 p-5 rounded-2xl bg-[#00BC7D]/10 border border-[#00BC7D]/20">
              <div className="w-10 h-10 rounded-xl bg-[#00BC7D]/20 flex items-center justify-center shrink-0">
                <MailCheck className="w-5 h-5 text-[#00BC7D]" />
              </div>
              <div>
                <p className="text-xs font-semibold text-zinc-300 mb-0.5">Code sent to</p>
                <p className="text-sm font-bold text-[#00BC7D] truncate">{email || "your email"}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-16 relative bg-background">
        <div className="absolute top-6 right-6">
          <ThemeToggle />
        </div>

        {/* Mobile logo */}
        <div className="flex md:hidden items-center gap-2.5 mb-10">
          <div className="w-9 h-9 rounded-xl bg-[#00BC7D] flex items-center justify-center text-white">
            <Library className="w-4.5 h-4.5" />
          </div>
          <span className="text-xl font-black tracking-tighter uppercase">PeerGraph</span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Icon */}
          <div className="w-14 h-14 rounded-2xl bg-[#00BC7D]/10 border border-[#00BC7D]/20 flex items-center justify-center mb-8">
            <ShieldCheck className="w-7 h-7 text-[#00BC7D]" />
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-black tracking-tighter mb-2 text-foreground">
              {isSignup ? "Verify your email" : "Enter reset code"}
            </h2>
            <p className="text-muted-foreground text-sm">
              We sent a 6-digit code to{" "}
              <span className="font-semibold text-foreground">{email}</span>
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleVerify}>
            {/* OTP input */}
            <div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit code"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                className="w-full bg-background border-2 border-border rounded-xl py-5 px-4 text-3xl font-black tracking-[0.4em] text-center outline-none focus:border-[#00BC7D] focus:ring-2 focus:ring-[#00BC7D]/15 transition-all placeholder:tracking-normal placeholder:text-base placeholder:font-normal placeholder:text-muted-foreground/50"
                disabled={loading}
                autoFocus
              />
              <p className="text-xs text-muted-foreground text-center mt-2">
                {6 - otp.length > 0 ? `${6 - otp.length} digits remaining` : "✓ Code complete"}
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full flex items-center justify-center gap-2 bg-[#00BC7D] hover:bg-[#009e69] text-white rounded-xl py-3.5 text-sm font-bold transition-all hover:shadow-[0_6px_24px_rgba(0,188,125,0.35)] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verifying…
                </>
              ) : (
                <>
                  {isSignup ? "Confirm email" : "Verify & continue"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-center text-sm text-muted-foreground">
              Didn't receive a code?{" "}
              <button type="button" className="text-[#00BC7D] font-semibold hover:underline">
                Resend code
              </button>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#00BC7D]/30 border-t-[#00BC7D] rounded-full animate-spin" />
      </div>
    }>
      <VerifyContent />
    </Suspense>
  );
}
