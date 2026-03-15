"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Library, Mail, Lock, User, Eye, EyeOff, ArrowRight, Shield, GraduationCap, CheckCircle2 } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { signup } from "@/app/actions/auth";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("name", name);
      fd.append("email", email);
      fd.append("password", password);
      const result = await signup(fd);
      if (result?.error) {
        toast.error(result.error);
      } else if (result?.success) {
        toast.success(result.success);
        router.push(`/verify?email=${encodeURIComponent(email)}&type=signup`);
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const perks = [
    { icon: GraduationCap, title: "Curriculum-matched AI", desc: "Our AI is tuned to your exact syllabus and uploaded notes." },
    { icon: Shield, title: "Your data, your control", desc: "Your notes and chats are private to you by default." },
    { icon: CheckCircle2, title: "Free to get started", desc: "No credit card needed. Start studying smarter right now." },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row overflow-hidden">

      {/* ── LEFT PANEL ── */}
      <div className="relative hidden md:flex md:w-[55%] bg-zinc-950 items-center justify-center p-12 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1541339907198-e08756ebafe1?q=80&w=2000"
          alt="University campus"
          className="absolute inset-0 w-full h-full object-cover opacity-15 grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#00BC7D]/15 via-zinc-950/80 to-zinc-950" />
        <div className="absolute bottom-1/3 left-0 w-[400px] h-[400px] bg-[#00BC7D]/10 rounded-full blur-[120px] pointer-events-none" />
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
              Join thousands<br />
              <span className="text-[#00BC7D]">of students.</span>
            </h1>
            <p className="text-lg text-zinc-400 font-medium leading-relaxed mb-12 max-w-md">
              Create your free account and start studying smarter with AI, peer sessions, and a curriculum tracker built for you.
            </p>

            <div className="space-y-6">
              {perks.map(({ icon: Icon, title, desc }, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#00BC7D]/15 border border-[#00BC7D]/25 flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5 text-[#00BC7D]" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-white mb-0.5">{title}</h5>
                    <p className="text-sm text-zinc-400 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── RIGHT PANEL (Form) ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 md:p-16 relative bg-background overflow-y-auto">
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
          className="w-full max-w-md py-4"
        >
          <div className="mb-8">
            <h2 className="text-3xl font-black tracking-tighter mb-2 text-foreground">Create an account</h2>
            <p className="text-muted-foreground text-sm">
              Already have an account?{" "}
              <Link href="/login" className="text-[#00BC7D] font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSignup}>
            {/* Name */}
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground group-focus-within:text-[#00BC7D] transition-colors" />
              <input
                type="text"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-background border border-border rounded-xl py-3.5 pl-11 pr-4 text-sm outline-none focus:border-[#00BC7D] focus:ring-2 focus:ring-[#00BC7D]/15 transition-all placeholder:text-muted-foreground/60"
                disabled={loading}
              />
            </div>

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
                placeholder="Choose a password (min. 8 chars)"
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

            {/* Confirm password */}
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-muted-foreground group-focus-within:text-[#00BC7D] transition-colors" />
              <input
                type={showConfirm ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-background border border-border rounded-xl py-3.5 pl-11 pr-12 text-sm outline-none focus:border-[#00BC7D] focus:ring-2 focus:ring-[#00BC7D]/15 transition-all placeholder:text-muted-foreground/60"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Password match indicator */}
            {confirmPassword && (
              <p className={`text-xs font-medium px-1 ${password === confirmPassword ? "text-[#00BC7D]" : "text-red-500"}`}>
                {password === confirmPassword ? "✓ Passwords match" : "✗ Passwords don't match"}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#00BC7D] hover:bg-[#009e69] text-white rounded-xl py-3.5 text-sm font-bold transition-all hover:shadow-[0_6px_24px_rgba(0,188,125,0.35)] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100 mt-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account…
                </>
              ) : (
                <>Create free account <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          <p className="mt-6 text-xs text-muted-foreground text-center leading-relaxed">
            By creating an account, you agree to our{" "}
            <a href="#" className="text-foreground hover:text-[#00BC7D] transition-colors">Terms of Service</a>{" "}
            and{" "}
            <a href="#" className="text-foreground hover:text-[#00BC7D] transition-colors">Privacy Policy</a>.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
