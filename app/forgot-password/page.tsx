"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Library, Mail, ArrowRight, AlertCircle, CheckCircle2, KeyRound } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { sendPasswordResetOTP } from "@/app/actions/auth";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const router = useRouter();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!email) { setMessage({ type: "error", text: "Please enter your email address" }); return; }
    setLoading(true);
    try {
      const result = await sendPasswordResetOTP(email);
      if (result?.error) {
        setMessage({ type: "error", text: result.error });
        setLoading(false);
      } else {
        setMessage({ type: "success", text: "Reset code sent! Check your inbox." });
        setTimeout(() => {
          router.push(`/verify?email=${encodeURIComponent(email)}&type=recovery`);
        }, 1500);
      }
    } catch {
      setMessage({ type: "error", text: "Something went wrong. Please try again." });
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row overflow-hidden">

      {/* ── LEFT PANEL ── */}
      <div className="relative hidden md:flex md:w-[55%] bg-zinc-950 items-center justify-center p-12 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2000"
          alt="Background"
          className="absolute inset-0 w-full h-full object-cover opacity-15 grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#00BC7D]/15 via-zinc-950/80 to-zinc-950" />
        <div className="absolute top-1/4 right-0 w-[350px] h-[350px] bg-[#00BC7D]/10 rounded-full blur-[100px] pointer-events-none" />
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
              Forgot your<br />
              <span className="text-[#00BC7D]">password?</span>
            </h1>
            <p className="text-lg text-zinc-400 font-medium leading-relaxed mb-12 max-w-md">
              No worries — it happens to everyone. Enter your email and we'll send you a 6-digit code to regain access.
            </p>

            <div className="flex items-center gap-4 p-5 rounded-2xl bg-[#00BC7D]/10 border border-[#00BC7D]/20">
              <div className="w-10 h-10 rounded-xl bg-[#00BC7D]/20 flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5 text-[#00BC7D]" />
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">
                We'll send a reset code to your registered email. The code expires in <span className="text-[#00BC7D] font-semibold">15 minutes</span>.
              </p>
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
            <KeyRound className="w-7 h-7 text-[#00BC7D]" />
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-black tracking-tighter mb-2 text-foreground">Reset your password</h2>
            <p className="text-muted-foreground text-sm">
              Enter the email you signed up with and we'll send a reset code.
            </p>
          </div>

          {message && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-center gap-3 p-4 rounded-xl border mb-6 text-sm font-medium ${
                message.type === "error"
                  ? "bg-red-500/8 border-red-500/20 text-red-500"
                  : "bg-[#00BC7D]/8 border-[#00BC7D]/20 text-[#00BC7D]"
              }`}
            >
              {message.type === "error" ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              {message.text}
            </motion.div>
          )}

          <form className="space-y-5" onSubmit={handleReset}>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground group-focus-within:text-[#00BC7D] transition-colors" />
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-background border border-border rounded-xl py-3.5 pl-11 pr-4 text-sm outline-none focus:border-[#00BC7D] focus:ring-2 focus:ring-[#00BC7D]/15 transition-all placeholder:text-muted-foreground/60"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#00BC7D] hover:bg-[#009e69] text-white rounded-xl py-3.5 text-sm font-bold transition-all hover:shadow-[0_6px_24px_rgba(0,188,125,0.35)] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Sending code…
                </>
              ) : (
                <>Send reset code <ArrowRight className="w-4 h-4" /></>
              )}
            </button>

            <p className="text-center text-sm text-muted-foreground">
              Remember your password?{" "}
              <Link href="/login" className="text-[#00BC7D] font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}