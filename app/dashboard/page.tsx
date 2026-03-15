import { getDashboardData } from "@/app/actions/dashboard";
import {
  Activity, BookOpen, Users, ArrowRight,
  Bot, FileText, MessageSquare, Star, User, Calendar, ChevronRight
} from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const { user, stats, activeSessions } = await getDashboardData();
  const firstName = user?.firstName || "there";

  const quickActions = [
    {
      label: "AI Assistant",
      description: "Chat with your PDFs and notes using AI — get summaries, answers, and explanations instantly.",
      icon: Bot,
      href: "/dashboard/pdf-intel",
    },
    {
      label: "My Curriculum",
      description: "Browse your full syllabus, unit-wise topics, and track your academic progress.",
      icon: BookOpen,
      href: "/dashboard/curriculum",
    },
    {
      label: "Notes & PYQs",
      description: "Access subject-wise notes, past year papers, and documents shared by peers.",
      icon: FileText,
      href: "/dashboard/resources",
    },
    {
      label: "Discussions",
      description: "Ask doubts, answer questions, and collaborate with peers across subjects.",
      icon: MessageSquare,
      href: "/dashboard/discussions",
    },
  ];

  return (
    <div className="w-full space-y-8 pb-20">

      {/* ── HERO ── */}
      <div className="relative overflow-hidden rounded-3xl bg-zinc-950 p-8 md:p-14 border border-white/[0.07] shadow-2xl">
        {/* Green glow top-right */}
        <div className="absolute top-0 right-0 w-[500px] h-[400px] bg-[#00BC7D]/20 rounded-full blur-[120px] -translate-y-1/3 translate-x-1/4 pointer-events-none" />
        {/* Faint second glow */}
        <div className="absolute bottom-0 left-1/3 w-[300px] h-[200px] bg-[#00BC7D]/10 rounded-full blur-[80px] translate-y-1/2 pointer-events-none" />
        {/* Dot-grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.8) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-10">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00BC7D]/15 border border-[#00BC7D]/30 text-[#00BC7D] text-xs font-bold uppercase tracking-widest">
              <span className="w-2 h-2 bg-[#00BC7D] rounded-full animate-pulse" />
              Active · PeerGraph
            </div>
            <h1 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter text-white leading-[0.9]">
              Welcome back,<br />
              <span className="text-[#00BC7D]">{firstName}.</span>
            </h1>
            <p className="text-zinc-400 text-base max-w-lg leading-relaxed">
              Your study hub is ready. Dive into your curriculum, chat with AI, or join a peer session.
            </p>
          </div>

          <div className="flex flex-row lg:flex-col gap-3 shrink-0">
            <Link
              href="/dashboard/curriculum"
              className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#00BC7D] text-white rounded-2xl font-bold text-sm overflow-hidden transition-all hover:shadow-[0_0_35px_rgba(0,188,125,0.4)] hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <span className="relative z-10 flex items-center gap-2">
                View Curriculum <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
            <Link
              href="/dashboard/pdf-intel"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/15 text-white rounded-2xl font-bold text-sm transition-all border border-white/10 active:scale-[0.98]"
            >
              <Bot className="w-4 h-4 text-[#00BC7D]" />
              Ask AI
            </Link>
          </div>
        </div>
      </div>

      {/* ── STATS ROW ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: "Syllabus Progress",
            value: `${stats.completion}%`,
            sub: "Topics completed",
            icon: Activity,
            progress: stats.completion,
          },
          {
            label: "Contributions",
            value: stats.karma.toLocaleString(),
            sub: "Points earned",
            icon: Star,
          },
          {
            label: "Sessions Attended",
            value: stats.sessionsTaken,
            sub: "Live study sessions",
            icon: Calendar,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="relative p-6 bg-card border border-border rounded-2xl overflow-hidden group hover:border-[#00BC7D]/40 hover:shadow-[0_8px_30px_rgba(0,188,125,0.08)] transition-all duration-300"
          >
            {/* Hover glow */}
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-[#00BC7D] rounded-full blur-3xl opacity-0 group-hover:opacity-[0.08] transition-opacity duration-500 pointer-events-none" />

            <div className="flex items-start justify-between mb-5">
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
              <div className="w-9 h-9 rounded-xl bg-[#00BC7D]/10 border border-[#00BC7D]/20 flex items-center justify-center shrink-0">
                <stat.icon className="w-4 h-4 text-[#00BC7D]" />
              </div>
            </div>
            <div className="text-5xl font-black tracking-tighter text-foreground mb-1">{stat.value}</div>
            <p className="text-xs text-muted-foreground font-medium">{stat.sub}</p>

            {stat.progress !== undefined && (
              <div className="mt-5 w-full bg-muted rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-1.5 rounded-full bg-[#00BC7D] transition-all duration-1000"
                  style={{ width: `${stat.progress}%` }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── QUICK ACCESS ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black uppercase tracking-tighter text-foreground">Quick Access</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group flex flex-col p-6 bg-card border border-border rounded-2xl hover:border-[#00BC7D]/40 hover:shadow-[0_8px_30px_rgba(0,188,125,0.08)] transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
            >
              <div className="w-11 h-11 rounded-xl bg-[#00BC7D]/10 border border-[#00BC7D]/20 flex items-center justify-center mb-5 group-hover:bg-[#00BC7D]/15 transition-colors duration-300">
                <action.icon className="w-5 h-5 text-[#00BC7D]" />
              </div>
              <h3 className="font-bold text-base text-foreground mb-2">{action.label}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed flex-1">{action.description}</p>
              <div className="flex items-center gap-1 mt-5 text-xs font-bold text-[#00BC7D]">
                Open <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── LIVE SESSIONS + PROMO (side by side on large screens) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Live Sessions — takes 2/3 width on large */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="relative flex items-center justify-center w-3 h-3">
                <div className="absolute w-3 h-3 bg-red-500/30 rounded-full animate-ping" />
                <div className="w-2 h-2 bg-red-500 rounded-full" />
              </div>
              <h2 className="text-xl font-black uppercase tracking-tighter text-foreground">Live Sessions</h2>
            </div>
            <Link
              href="/dashboard/sessions"
              className="text-xs font-bold text-[#00BC7D] hover:underline flex items-center gap-1"
            >
              View all <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeSessions && activeSessions.length > 0 ? (
              activeSessions.slice(0, 4).map((session: any) => {
                const hostName = session.host?.full_name || "Anonymous Peer";
                const hostAvatar = session.host?.avatar_url;
                const route = session.meeting_link?.includes("/dashboard/sessions/room/")
                  ? session.meeting_link
                  : `/dashboard/sessions/room/${session.meeting_link || session.id}`;

                return (
                  <div
                    key={session.id}
                    className="group bg-card border border-border rounded-2xl p-5 hover:border-[#00BC7D]/30 hover:shadow-[0_8px_30px_rgba(0,188,125,0.07)] transition-all duration-300 flex flex-col"
                  >
                    {/* Host */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className="relative shrink-0">
                        {hostAvatar ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={hostAvatar} alt={hostName} className="w-9 h-9 rounded-xl object-cover border border-border" />
                        ) : (
                          <div className="w-9 h-9 rounded-xl bg-muted border border-border flex items-center justify-center">
                            <User className="w-4 h-4 text-muted-foreground" />
                          </div>
                        )}
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-red-500 border-2 border-background rounded-full" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold text-muted-foreground">Hosted by</p>
                        <p className="text-sm font-bold text-foreground truncate">{hostName}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-red-500/10 border border-red-500/20 px-2 py-1 rounded-full shrink-0">
                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                        <span className="text-[9px] font-bold text-red-500 uppercase tracking-widest">Live</span>
                      </div>
                    </div>

                    <h3 className="text-sm font-bold text-foreground leading-snug line-clamp-2 flex-1 mb-4 group-hover:text-[#00BC7D] transition-colors">
                      {session.title}
                    </h3>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Users className="w-3.5 h-3.5" />
                        <span className="text-xs font-medium">{session.max_participants || 10} seats</span>
                      </div>
                      <Link
                        href={route}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#00BC7D] text-white rounded-xl text-xs font-bold transition-all hover:bg-[#009e69] hover:shadow-[0_4px_15px_rgba(0,188,125,0.35)] active:scale-95"
                      >
                        Join <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full py-14 flex flex-col items-center justify-center bg-[#00BC7D]/[0.03] border border-dashed border-[#00BC7D]/20 rounded-2xl">
                <div className="w-12 h-12 rounded-2xl bg-[#00BC7D]/10 border border-[#00BC7D]/20 flex items-center justify-center mb-4">
                  <Users className="w-5 h-5 text-[#00BC7D]" />
                </div>
                <h3 className="text-base font-bold text-foreground mb-1">No active sessions</h3>
                <p className="text-sm text-muted-foreground max-w-xs text-center mb-5">
                  No peers are hosting right now. Be the first to start a session.
                </p>
                <Link
                  href="/dashboard/sessions/create"
                  className="px-6 py-2.5 bg-[#00BC7D] text-white rounded-xl font-bold text-sm hover:bg-[#009e69] transition-all hover:shadow-[0_4px_15px_rgba(0,188,125,0.35)]"
                >
                  Host a Session
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Feature Promo column — 1/3 width on large */}
        <div className="flex flex-col gap-4">
          {/* AI Promo */}
          <Link
            href="/dashboard/pdf-intel"
            className="group relative overflow-hidden rounded-2xl bg-[#00BC7D] p-6 text-white hover:shadow-[0_15px_40px_rgba(0,188,125,0.35)] transition-all duration-300 hover:-translate-y-0.5 flex-1"
          >
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />
            <div className="relative z-10">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center mb-5">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black mb-2 uppercase tracking-tight leading-tight">AI Study<br />Assistant</h3>
              <p className="text-white/75 text-sm leading-relaxed mb-5">
                Upload your notes and PDFs. Get instant answers, summaries, and deep explanations.
              </p>
              <span className="inline-flex items-center gap-2 font-bold text-sm bg-white/15 hover:bg-white/25 px-4 py-2 rounded-xl transition-colors">
                Open <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>

          {/* Resources Promo */}
          <Link
            href="/dashboard/resources"
            className="group relative overflow-hidden rounded-2xl bg-card border border-border p-6 hover:border-[#00BC7D]/40 hover:shadow-[0_8px_30px_rgba(0,188,125,0.08)] transition-all duration-300 hover:-translate-y-0.5"
          >
            <div className="absolute bottom-0 right-0 w-28 h-28 bg-[#00BC7D] rounded-full blur-3xl opacity-0 group-hover:opacity-[0.07] transition-opacity duration-500 pointer-events-none" />
            <div className="relative z-10">
              <div className="w-11 h-11 rounded-xl bg-[#00BC7D]/10 border border-[#00BC7D]/20 flex items-center justify-center mb-5 group-hover:bg-[#00BC7D]/15 transition-colors">
                <FileText className="w-5 h-5 text-[#00BC7D]" />
              </div>
              <h3 className="text-xl font-black mb-2 uppercase tracking-tight text-foreground leading-tight">Notes &<br />Past Papers</h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-5">
                Subject-wise notes, PYQs, and resources shared by your peers, all in one place.
              </p>
              <span className="inline-flex items-center gap-2 font-bold text-sm text-[#00BC7D]">
                Browse <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>
        </div>
      </div>

    </div>
  );
}