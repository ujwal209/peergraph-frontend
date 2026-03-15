"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Library, Mail, Lock, Eye, EyeOff, ArrowRight, BookOpen, Users, Bot } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { login } from "@/app/actions/auth";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";

const features = [
  { icon: Bot, text: "Chat with your notes using AI" },
  { icon: Users, text: "Join live study sessions" },
  { icon: BookOpen, text: "Track your curriculum progress" },
];

function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const message = searchParams.get("message");
    if (message) toast.info(message);
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error("Please fill in all fields"); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("email", email);
      fd.append("password", password);
      const result = await login(fd);
      if (result?.error) { toast.error(result.error); setLoading(false); }
      else toast.success("Welcome back!");
    } catch (error: any) {
      if (error?.message?.includes("NEXT_REDIRECT") || error?.digest?.includes("NEXT_REDIRECT")) throw error;
      toast.error("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row overflow-hidden">
      
      {/* ── LEFT PANEL ── */}
      <div className="relative hidden md:flex md:w-[55%] bg-zinc-950 items-center justify-center p-12 overflow-hidden">
        {/* Background image */}
        <img
          src="https://images.unsplash.com/photo-1523050335102-c6744729ea2a?q=80&w=2000"
          alt="Students studying"
          className="absolute inset-0 w-full h-full object-cover opacity-15 grayscale"
        />
        {/* Gradients */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#00BC7D]/15 via-zinc-950/80 to-zinc-950" />
        <div className="absolute top-1/3 right-0 w-[400px] h-[400px] bg-[#00BC7D]/10 rounded-full blur-[120px] pointer-events-none" />
        {/* Dot grid */}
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
              Good to have<br />
              <span className="text-[#00BC7D]">you back.</span>
            </h1>
            <p className="text-lg text-zinc-400 font-medium leading-relaxed mb-12 max-w-md">
              Your study materials, AI assistant, and classmates are all waiting. Sign in and pick up right where you left off.
            </p>

            <div className="space-y-4">
              {features.map(({ icon: Icon, text }, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#00BC7D]/15 border border-[#00BC7D]/25 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#00BC7D]" />
                  </div>
                  <span className="text-sm font-medium text-zinc-300">{text}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── RIGHT PANEL (Form) ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-16 relative bg-background">
        <div className="absolute top-6 right-6 flex items-center gap-3">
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
          <div className="mb-10">
            <h2 className="text-3xl font-black tracking-tighter mb-2 text-foreground">Sign in</h2>
            <p className="text-muted-foreground text-sm">
              Don't have an account?{" "}
              <Link href="/signup" className="text-[#00BC7D] font-semibold hover:underline">
                Create one free
              </Link>
            </p>
          </div>

          <form className="space-y-5" onSubmit={handleLogin}>
            {/* Email */}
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

            {/* Password */}
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground group-focus-within:text-[#00BC7D] transition-colors" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-background border border-border rounded-xl py-3.5 pl-11 pr-12 text-sm outline-none focus:border-[#00BC7D] focus:ring-2 focus:ring-[#00BC7D]/15 transition-all placeholder:text-muted-foreground/60"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Remember + Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-border accent-[#00BC7D] cursor-pointer"
                />
                <span className="text-xs text-muted-foreground group-hover:text-foreground transition-colors">Remember me</span>
              </label>
              <Link href="/forgot-password" className="text-xs text-[#00BC7D] font-semibold hover:underline">
                Forgot password?
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#00BC7D] hover:bg-[#009e69] text-white rounded-xl py-3.5 text-sm font-bold transition-all hover:shadow-[0_6px_24px_rgba(0,188,125,0.35)] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : (
                <>Sign in <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <div className="mt-8 p-4 rounded-xl bg-muted/50 border border-border">
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              By signing in, you agree to our{" "}
              <a href="#" className="text-foreground hover:text-[#00BC7D] transition-colors">Terms of Service</a>{" "}
              and{" "}
              <a href="#" className="text-foreground hover:text-[#00BC7D] transition-colors">Privacy Policy</a>.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#00BC7D]/30 border-t-[#00BC7D] rounded-full animate-spin" />
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}