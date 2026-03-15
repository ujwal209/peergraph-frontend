"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  BookOpen,
  Search,
  ChevronRight,
  Library,
  Menu,
  X,
  Github,
  Twitter,
  Linkedin,
  Play,
  MessageSquare,
  Bot,
  Users,
  Star,
  ArrowRight,
  Zap,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";
import { getLandingUser } from "@/app/actions/user";

// ─────────────────────────────────────────────
// NAVBAR
// ─────────────────────────────────────────────
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    getLandingUser()
      .then(setUser)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const navLinks = [
    { label: "Features", href: "#features" },
    { label: "AI Study", href: "#ai-study" },
    { label: "Sessions", href: "#sessions" },
    { label: "Leaderboard", href: "#leaderboard" },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/90 backdrop-blur-xl border-b border-border shadow-sm py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-[1400px] mx-auto flex items-center justify-between px-6 md:px-10">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#00BC7D] flex items-center justify-center text-white shadow-[0_0_15px_rgba(0,188,125,0.35)]">
            <Library className="w-4.5 h-4.5" />
          </div>
          <span className="text-xl font-black tracking-tighter uppercase text-foreground">PeerGraph</span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-8 text-sm font-semibold text-muted-foreground">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-foreground transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="hidden sm:flex items-center gap-2">
            {!loading && (
              user ? (
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 h-10 px-5 rounded-xl bg-[#00BC7D] text-white font-bold text-sm hover:bg-[#009e69] transition-all hover:shadow-[0_0_20px_rgba(0,188,125,0.4)]"
                >
                  Go to Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Button variant="ghost" asChild className="rounded-xl font-semibold text-sm">
                    <Link href="/login">Log in</Link>
                  </Button>
                  <Button
                    asChild
                    className="bg-[#00BC7D] hover:bg-[#009e69] text-white rounded-xl h-10 px-6 text-sm font-bold shadow-[0_0_20px_rgba(0,188,125,0.3)] transition-all hover:scale-105 border-none"
                  >
                    <Link href="/signup">Get Started Free</Link>
                  </Button>
                </>
              )
            )}
          </div>
          <button
            className="lg:hidden p-2 text-foreground/80 hover:text-foreground"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="lg:hidden absolute top-full left-4 right-4 mt-2 bg-background/95 backdrop-blur-xl rounded-2xl p-6 border border-border shadow-2xl flex flex-col gap-4 z-40"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="text-sm font-semibold text-muted-foreground hover:text-foreground py-1"
              >
                {link.label}
              </a>
            ))}
            <div className="h-px bg-border" />
            {!loading && (
              user ? (
                <Button
                  asChild
                  className="bg-[#00BC7D] text-white hover:bg-[#009e69] rounded-xl font-bold h-11 border-none"
                >
                  <Link href="/dashboard" onClick={() => setIsOpen(false)}>
                    Go to Dashboard
                  </Link>
                </Button>
              ) : (
                <>
                  <Button variant="outline" asChild className="rounded-xl font-bold h-11">
                    <Link href="/login" onClick={() => setIsOpen(false)}>Log in</Link>
                  </Button>
                  <Button
                    asChild
                    className="bg-[#00BC7D] text-white hover:bg-[#009e69] rounded-xl font-bold h-11 border-none"
                  >
                    <Link href="/signup" onClick={() => setIsOpen(false)}>Get Started Free</Link>
                  </Button>
                </>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

// ─────────────────────────────────────────────
// HERO
// ─────────────────────────────────────────────
const Hero = () => {
  const slides = [
    {
      image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=2000",
      badge: "Your AI-powered study companion",
      heading: <>Study Smarter.<br />Learn Together.</>,
      sub: "Chat with your notes and PDFs, join live study sessions with classmates, and track your progress — all in one place built for students.",
      features: ["AI Chat with PDFs", "Live study rooms", "Curriculum tracker"],
      cta: "Start for Free",
      ctaLink: "/signup",
      secondary: "See Features",
      secondaryLink: "#features",
    },
    {
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2000",
      badge: "Real-time peer study",
      heading: <>Study with Your<br />Classmates, Live.</>,
      sub: "Create or join live audio study sessions with peers from your college. Share screens, ask questions, and learn together in real-time.",
      features: ["Live audio rooms", "Screen sharing", "Session recordings"],
      cta: "Join a Session",
      ctaLink: "/signup",
      secondary: "Learn More",
      secondaryLink: "#sessions",
    },
    {
      image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=2000",
      badge: "Earn points by helping peers",
      heading: <>Teach Others,<br />Grow Faster.</>,
      sub: "Share your notes, answer questions, and host study sessions. Earn contribution points that build your academic reputation on campus.",
      features: ["Contribution points", "Top contributor rankings", "Verified experts"],
      cta: "Get Started",
      ctaLink: "/signup",
      secondary: "View Leaderboard",
      secondaryLink: "#leaderboard",
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const slide = slides[currentIndex];

  return (
    <div className="relative w-full h-screen min-h-[700px] flex items-center justify-center overflow-hidden bg-background">
      {/* Background image */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.image}
            className="w-full h-full object-cover grayscale opacity-15 dark:opacity-20"
            alt="Students studying"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/85 to-background" />
        </motion.div>
      </AnimatePresence>

      {/* Green ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-[#00BC7D]/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Content */}
      <div className="relative z-20 flex flex-col items-center text-center px-6 w-full max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={`content-${currentIndex}`}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="w-full flex flex-col items-center"
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00BC7D]/30 bg-[#00BC7D]/10 text-[#00BC7D] text-xs font-bold mb-8">
              <span className="w-2 h-2 rounded-full bg-[#00BC7D] animate-pulse" />
              {slide.badge}
            </div>

            {/* Headline */}
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[0.9] mb-6 text-foreground">
              {slide.heading}
            </h1>

            {/* Subtext */}
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-8 font-medium">
              {slide.sub}
            </p>

            {/* Feature chips */}
            <div className="flex flex-wrap justify-center gap-2.5 mb-10">
              {slide.features.map((f, i) => (
                <div
                  key={i}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00BC7D]/10 border border-[#00BC7D]/25 text-xs font-bold text-[#00BC7D]"
                >
                  <ChevronRight className="w-3 h-3" />
                  {f}
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                asChild
                className="bg-[#00BC7D] hover:bg-[#009e69] text-white rounded-2xl h-14 px-10 text-base font-bold shadow-[0_0_30px_rgba(0,188,125,0.4)] hover:scale-105 transition-all border-none"
              >
                <Link href={slide.ctaLink}>{slide.cta}</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="rounded-2xl h-14 px-10 text-base font-bold border-2 border-border bg-background/40 text-foreground hover:bg-foreground hover:text-background transition-all backdrop-blur-md"
              >
                <a href={slide.secondaryLink}>{slide.secondary}</a>
              </Button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Slide indicators */}
        <div className="flex gap-3 mt-14">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className="group relative h-3 flex items-center justify-center cursor-pointer"
              aria-label={`Slide ${idx + 1}`}
            >
              <div
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  idx === currentIndex
                    ? "w-10 bg-[#00BC7D] shadow-[0_0_8px_rgba(0,188,125,0.6)]"
                    : "w-4 bg-foreground/20 hover:bg-foreground/40"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────
// FEATURES GRID
// ─────────────────────────────────────────────
const FeaturesGrid = () => {
  const features = [
    {
      icon: Bot,
      title: "Chat with Your Notes",
      desc: "Upload any PDF, notes, or slide deck and ask questions like you're talking to a tutor. Get instant, accurate answers with page references.",
    },
    {
      icon: Users,
      title: "Live Study Rooms",
      desc: "Join live audio sessions hosted by classmates. Study together, ask questions out loud, and collaborate in real-time.",
    },
    {
      icon: BookOpen,
      title: "Curriculum Tracker",
      desc: "See your full syllabus laid out clearly. Mark topics as done and track your progress across every subject and semester.",
    },
    {
      icon: FileText,
      title: "Notes & Past Papers",
      desc: "Access and share notes, assignments, and previous year question papers sorted by subject, semester, and topic.",
    },
    {
      icon: MessageSquare,
      title: "Peer Discussions",
      desc: "Post your doubts, get answers from classmates and seniors. Build a helpful Q&A community for your entire department.",
    },
    {
      icon: Star,
      title: "Contribution Points",
      desc: "Earn points every time you share notes, answer a question, or host a study session. Build your reputation on campus.",
    },
  ];

  return (
    <section className="py-28 bg-zinc-50 dark:bg-zinc-950/50 border-t border-border" id="features">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00BC7D]/30 bg-[#00BC7D]/10 text-[#00BC7D] text-xs font-bold mb-6">
            <Zap className="w-3 h-3" />
            Everything you need to study better
          </div>
          <h2 className="text-5xl md:text-6xl font-black tracking-tighter text-foreground mb-5 uppercase">
            Built for Students,<br />
            <span className="text-[#00BC7D]">By Students.</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
            PeerGraph brings together AI, peer collaboration, and course management into one clean platform — so you can stop switching tabs and start actually studying.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -4 }}
              className="group p-8 bg-background border border-border rounded-3xl hover:border-[#00BC7D]/40 hover:shadow-[0_10px_40px_rgba(0,188,125,0.08)] transition-all duration-300 cursor-default"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#00BC7D]/10 border border-[#00BC7D]/20 flex items-center justify-center mb-6 group-hover:bg-[#00BC7D]/15 transition-colors">
                <feature.icon className="w-6 h-6 text-[#00BC7D]" />
              </div>
              <h3 className="text-xl font-black mb-3 text-foreground tracking-tight">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed font-medium">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────
// AI STUDY SECTION
// ─────────────────────────────────────────────
const AIStudySection = () => (
  <section className="py-28 bg-background border-t border-border" id="ai-study">
    <div className="max-w-[1400px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
      <div>
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-muted text-muted-foreground text-xs font-bold mb-8">
          <Shield className="w-3 h-3" />
          AI-powered document chat
        </div>
        <h2 className="text-5xl md:text-6xl font-black mb-8 leading-[1] tracking-tighter text-foreground uppercase">
          Your Notes,<br />
          <span className="text-[#00BC7D]">Now Interactive.</span>
        </h2>
        <p className="text-xl text-muted-foreground mb-10 font-medium leading-relaxed max-w-lg">
          Upload your PDFs and lecture slides. Then, simply ask questions. Our AI reads your documents and gives you precise, page-referenced answers — like having a tutor available 24/7.
        </p>
        <div className="space-y-6 mb-10">
          {[
            {
              title: "Ask anything about your notes",
              desc: "Get explanations, summaries, and definitions from your own uploaded study material.",
            },
            {
              title: "Instant flashcard generation",
              desc: "Turn a 100-page slide deck into ready-to-study flashcards with a single click.",
            },
            {
              title: "Cross-document search",
              desc: "Find related concepts across all your uploaded documents at once.",
            },
          ].map((item, i) => (
            <div key={i} className="flex gap-4 items-start group">
              <div className="mt-1.5 w-3 h-3 rounded-sm bg-[#00BC7D]/20 border border-[#00BC7D] group-hover:bg-[#00BC7D] transition-colors shrink-0" />
              <div>
                <h5 className="font-bold text-sm mb-1 text-foreground">{item.title}</h5>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <Button
          asChild
          className="bg-[#00BC7D] hover:bg-[#009e69] text-white rounded-2xl h-13 px-8 text-sm font-bold shadow-[0_0_20px_rgba(0,188,125,0.3)] hover:scale-105 transition-all border-none"
        >
          <Link href="/signup">Try AI Study Assistant</Link>
        </Button>
      </div>

      {/* Mock UI */}
      <div className="relative aspect-square md:aspect-[4/3] bg-card rounded-3xl border border-border shadow-2xl overflow-hidden group">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000')] bg-cover opacity-10 dark:opacity-20 grayscale group-hover:opacity-20 transition-all duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />

        {/* Chat UI mock */}
        <div className="absolute bottom-8 left-6 right-6 space-y-3">
          {/* User message */}
          <div className="bg-[#00BC7D]/10 border border-[#00BC7D]/20 rounded-2xl rounded-br-md px-5 py-3.5 ml-12 text-sm font-medium text-foreground">
            Explain Fourier Transforms from Lecture 4
          </div>
          {/* AI reply */}
          <div className="bg-background/90 backdrop-blur-xl border border-border rounded-2xl rounded-bl-md px-5 py-3.5 mr-6 shadow-xl">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5 h-5 rounded-full bg-[#00BC7D] flex items-center justify-center">
                <Bot className="w-3 h-3 text-white" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#00BC7D]">AI Assistant</span>
            </div>
            <p className="text-sm text-foreground leading-relaxed">
              Based on <span className="text-[#00BC7D] font-semibold">Lecture 4, Page 12</span> — A Fourier Transform breaks a signal into its frequency components, like splitting white light into a rainbow...
            </p>
            <div className="mt-2 text-xs text-muted-foreground underline underline-offset-2 cursor-pointer hover:text-[#00BC7D] transition-colors">
              View source page →
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

// ─────────────────────────────────────────────
// LIVE SESSIONS
// ─────────────────────────────────────────────
const LiveSessions = () => {
  const sessions = [
    {
      host: "Sarah J.",
      topic: "Advanced Data Structures & Algorithms",
      type: "Whiteboard session",
      viewers: 24,
      avatars: [
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50&h=50&fit=crop",
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=50&h=50&fit=crop",
      ],
      tags: ["CS401", "Trees"],
    },
    {
      host: "Kevin M.",
      topic: "System Design for Final Exams",
      type: "Audio discussion",
      viewers: 56,
      avatars: [
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50&h=50&fit=crop",
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=50&h=50&fit=crop",
      ],
      tags: ["Senior", "Docker"],
    },
    {
      host: "Elena V.",
      topic: "Calculus III: Vector Fields & Surface Integrals",
      type: "PDF review",
      viewers: 18,
      avatars: [
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop",
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop",
      ],
      tags: ["MATH301", "Exam Prep"],
    },
  ];

  return (
    <section className="py-28 bg-zinc-50 dark:bg-zinc-950/50 border-t border-border" id="sessions">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00BC7D]/30 bg-[#00BC7D]/10 text-[#00BC7D] text-xs font-bold mb-6">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Happening right now
            </div>
            <h2 className="text-5xl md:text-6xl font-black mb-6 uppercase tracking-tighter text-foreground">
              Don't Study<br />
              <span className="text-[#00BC7D]">Alone.</span>
            </h2>
            <p className="text-xl text-muted-foreground font-medium leading-relaxed">
              Join live study sessions hosted by classmates. Ask questions, share screens, and learn together — whenever, wherever.
            </p>
          </div>
          <Button
            variant="outline"
            asChild
            className="rounded-2xl border-2 border-border h-13 px-10 font-bold text-sm hover:bg-foreground hover:text-background transition-all shrink-0"
          >
            <Link href="/signup">Browse Sessions</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sessions.map((session, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -6 }}
              className="group relative bg-background border border-border rounded-3xl shadow-sm hover:shadow-xl hover:border-[#00BC7D]/40 transition-all duration-300 overflow-hidden cursor-pointer"
            >
              {/* Top green gradient */}
              <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-[#00BC7D]/8 to-transparent" />

              <div className="p-7 relative z-10">
                {/* Tags + Live badge */}
                <div className="flex items-center justify-between mb-5">
                  <div className="flex gap-2">
                    {session.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-[9px] font-bold px-2.5 py-1 bg-muted border border-border rounded-full text-muted-foreground uppercase tracking-wider"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 text-[9px] font-bold px-2.5 py-1 rounded-full border border-red-500/30 text-red-500 bg-red-500/10 uppercase tracking-widest">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    Live
                  </div>
                </div>

                <h3 className="text-xl font-black mb-2 leading-tight text-foreground group-hover:text-[#00BC7D] transition-colors line-clamp-2">
                  {session.topic}
                </h3>
                <p className="text-xs text-muted-foreground font-semibold mb-6 uppercase tracking-wider">{session.type}</p>

                {/* Host + viewers */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={session.avatars[0]}
                      alt={session.host}
                      className="w-10 h-10 rounded-full border-2 border-background object-cover relative z-20"
                    />
                    <div className="flex -space-x-3 ml-0.5">
                      {session.avatars.slice(1).map((av, idx) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={idx}
                          src={av}
                          alt="Viewer"
                          className="w-9 h-9 rounded-full border-2 border-background object-cover"
                          style={{ zIndex: 10 - idx }}
                        />
                      ))}
                      <div className="w-9 h-9 rounded-full border-2 border-background bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground relative z-0">
                        +{session.viewers}
                      </div>
                    </div>
                  </div>

                  <div className="opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                    <div className="w-10 h-10 rounded-full bg-[#00BC7D] flex items-center justify-center text-white shadow-[0_4px_16px_rgba(0,188,125,0.4)]">
                      <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// ─────────────────────────────────────────────
// LEADERBOARD
// ─────────────────────────────────────────────
const Leaderboard = () => (
  <section className="py-28 bg-background border-t border-border" id="leaderboard">
    <div className="max-w-[1400px] mx-auto px-6 md:px-10">
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00BC7D]/30 bg-[#00BC7D]/10 text-[#00BC7D] text-xs font-bold mb-6">
          <Star className="w-3 h-3" />
          Top contributors this month
        </div>
        <h2 className="text-5xl md:text-6xl font-black uppercase tracking-tighter text-foreground mb-5">
          The Top<br />
          <span className="text-[#00BC7D]">Contributors</span>
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-medium leading-relaxed">
          Every note you share, every question you answer, every session you host earns you points and builds your reputation among peers.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-4">
        {[
          { name: "Jordan Smith", points: "2,480", badges: 12, rank: 1, major: "Computer Science", img: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=150&h=150&fit=crop" },
          { name: "Miyu Sato", points: "2,120", badges: 9, rank: 2, major: "Electrical Engineering", img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop" },
          { name: "Carlos Ruiz", points: "1,950", badges: 11, rank: 3, major: "Mechanical Engineering", img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop" },
        ].map((person, i) => (
          <div
            key={i}
            className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-card border border-border rounded-2xl hover:border-[#00BC7D]/30 transition-all duration-300 group shadow-sm hover:shadow-lg cursor-default"
          >
            <div className="text-5xl font-black text-muted-foreground/15 group-hover:text-[#00BC7D]/15 transition-colors tabular-nums shrink-0">
              0{person.rank}
            </div>
            <div className="w-16 h-16 rounded-2xl border-2 border-border overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-500 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={person.img} alt={person.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h4 className="font-black text-2xl tracking-tight text-foreground mb-1">{person.name}</h4>
              <div className="flex items-center justify-center sm:justify-start gap-3">
                <span className="text-xs font-semibold text-muted-foreground">{person.major}</span>
                <span className="w-1 h-1 rounded-full bg-border" />
                <span className="text-xs font-bold text-[#00BC7D]">{person.badges} Badges</span>
              </div>
            </div>
            <div className="text-center sm:text-right bg-muted/50 rounded-xl px-6 py-3">
              <div className="text-3xl font-black text-foreground group-hover:text-[#00BC7D] transition-colors">{person.points}</div>
              <div className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mt-0.5">Points</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// ─────────────────────────────────────────────
// CTA SECTION
// ─────────────────────────────────────────────
const CTASection = () => (
  <section className="py-24 border-t border-border bg-zinc-50 dark:bg-zinc-950/50">
    <div className="max-w-[1400px] mx-auto px-6 md:px-10">
      <div className="relative overflow-hidden rounded-3xl bg-[#00BC7D] text-white p-12 md:p-20 text-center">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-white/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-black/10 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/4" />
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="relative z-10">
          <h2 className="text-5xl md:text-7xl font-black tracking-tighter mb-5 uppercase">
            Ready to Study<br />Smarter?
          </h2>
          <p className="text-xl text-white/80 max-w-xl mx-auto mb-10 leading-relaxed font-medium">
            Join thousands of students already using PeerGraph to boost their grades, share notes, and learn together.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              asChild
              className="bg-white text-[#00BC7D] hover:bg-white/90 rounded-2xl h-14 px-10 text-base font-black shadow-xl hover:scale-105 transition-all border-none"
            >
              <Link href="/signup">Get Started — It's Free</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="rounded-2xl h-14 px-10 text-base font-bold border-2 border-white/30 bg-white/10 text-white hover:bg-white/20 transition-all backdrop-blur-md"
            >
              <Link href="/login">Log in</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  </section>
);

// ─────────────────────────────────────────────
// LANDING PAGE
// ─────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-[#00BC7D] selection:text-white font-sans overflow-x-hidden">
      <Navbar />

      <main>
        <Hero />
        <FeaturesGrid />
        <AIStudySection />
        <LiveSessions />
        <Leaderboard />
        <CTASection />
      </main>

      {/* FOOTER */}
      <footer className="bg-zinc-100 dark:bg-zinc-950 pt-16 pb-10 px-6 md:px-10 border-t border-border">
        <div className="max-w-[1400px] mx-auto">
          {/* Top */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12 pb-12 border-b border-border">
            <div className="flex items-center gap-2.5 text-[#00BC7D]">
              <Library className="w-7 h-7" />
              <span className="text-2xl font-black tracking-tighter uppercase">PeerGraph</span>
            </div>
            <div className="flex items-center gap-3">
              {[
                { icon: Twitter, label: "Twitter" },
                { icon: Github, label: "GitHub" },
                { icon: Linkedin, label: "LinkedIn" },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="w-10 h-10 rounded-xl border border-border bg-background flex items-center justify-center hover:bg-[#00BC7D] hover:border-[#00BC7D] hover:text-white transition-all text-muted-foreground"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
            {[
              {
                title: "Product",
                links: ["AI Study Assistant", "Live Sessions", "Curriculum Tracker", "Notes & PYQs"],
              },
              {
                title: "Community",
                links: ["Discussions", "Leaderboard", "Top Contributors", "Study Groups"],
              },
              {
                title: "Company",
                links: ["About Us", "Careers", "Contact", "Blog"],
              },
              {
                title: "Legal",
                links: ["Privacy Policy", "Terms of Service", "Security"],
              },
            ].map((col) => (
              <div key={col.title}>
                <h5 className="font-bold text-xs mb-5 text-foreground uppercase tracking-wider">{col.title}</h5>
                <div className="flex flex-col gap-3">
                  {col.links.map((link) => (
                    <a
                      key={link}
                      href="#"
                      className="text-sm text-muted-foreground hover:text-[#00BC7D] transition-colors font-medium"
                    >
                      {link}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom */}
          <div className="pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground font-medium">
            <p>© 2026 PeerGraph. All rights reserved.</p>
            <p>Made with ♥ for students everywhere.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}