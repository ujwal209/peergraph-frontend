import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { 
  Library, BookOpen, MessageSquare, User, LogOut, 
  Bot, Users, FileText, Sparkles
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return redirect("/login");
  if (!user.user_metadata?.onboarded) return redirect("/onboarding");

  const avatarUrl = user.user_metadata?.avatar_url;
  const firstName = user.user_metadata?.full_name?.split(" ")[0] || user.email?.split("@")[0] || "Peer";

  const navLinks = [
    { label: "AI Assistant", icon: Bot, href: "/dashboard/pdf-intel" },
    { label: "Curriculum", icon: BookOpen, href: "/dashboard/curriculum" },
    { label: "Resources", icon: FileText, href: "/dashboard/resources" },
    { label: "Discussions", icon: MessageSquare, href: "/dashboard/discussions" },
    { label: "Sessions", icon: Users, href: "/dashboard/sessions" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background group">
      
      {/* ── TOP NAVBAR ── */}
      <nav className="group-has-[#is-room-page]:hidden sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl h-16 flex items-center px-4 md:px-6 lg:px-8">
        
        {/* Subtle gradient line at the bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#00BC7D]/30 to-transparent" />

        {/* Left: Logo */}
        <div className="flex-1 flex items-center">
          <Link href="/dashboard" className="flex items-center gap-2.5 group/logo shrink-0">
            <div className="relative w-8 h-8 rounded-xl bg-[#00BC7D] flex items-center justify-center text-white transition-all duration-300 group-hover/logo:shadow-[0_0_16px_rgba(0,188,125,0.5)] group-hover/logo:scale-105">
              <Library className="w-4 h-4" />
            </div>
            <div className="hidden sm:flex flex-col -gap-0.5">
              <span className="font-black italic uppercase tracking-tighter text-base leading-none">PeerGraph</span>
              <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-muted-foreground leading-none mt-0.5">Student Intelligence</span>
            </div>
          </Link>
        </div>

        {/* Center: Nav Links */}
        <div className="hidden md:flex items-center justify-center gap-1">
          {navLinks.map((item) => (
            <Link 
              key={item.href} 
              href={item.href}
              className="relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground font-semibold text-sm transition-all duration-200 group/link"
            >
              <item.icon className="w-4 h-4 text-muted-foreground group-hover/link:text-[#00BC7D] transition-colors shrink-0" />
              <span className="hidden lg:inline">{item.label}</span>
            </Link>
          ))}
        </div>

        {/* Right: Theme + Avatar + SignOut */}
        <div className="flex-1 flex items-center justify-end gap-2 sm:gap-3">
          
          {/* Greeting chip — desktop only */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-muted/60 border border-border/60 rounded-full">
            <Sparkles className="w-3 h-3 text-[#00BC7D]" />
            <span className="text-xs font-semibold text-muted-foreground">Hi, {firstName}!</span>
          </div>

          {/* Theme Toggle */}
          <div className="shrink-0">
            <ThemeToggle />
          </div>

          {/* Separator */}
          <div className="hidden sm:block w-px h-6 bg-border" />

          {/* Profile Avatar */}
          <Link href="/dashboard/profile" className="shrink-0 group/avatar relative" title="Your Profile">
            {avatarUrl ? (
              <img 
                src={avatarUrl} 
                alt="Profile" 
                className="w-8 h-8 rounded-full border-2 border-border object-cover group-hover/avatar:border-[#00BC7D] transition-all duration-200 shadow-sm" 
              />
            ) : (
              <div className="w-8 h-8 rounded-full border-2 border-border bg-muted flex items-center justify-center group-hover/avatar:border-[#00BC7D] transition-all duration-200">
                <User className="w-4 h-4 text-muted-foreground group-hover/avatar:text-[#00BC7D] transition-colors" />
              </div>
            )}
            {/* Online dot */}
            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-[#00BC7D] border-2 border-background rounded-full" />
          </Link>

          {/* Sign Out */}
          <form action={signOut}>
            <button 
              title="Sign Out"
              className="flex items-center justify-center w-8 h-8 rounded-xl hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </form>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="group-has-[#is-room-page]:p-0 group-has-[#is-room-page]:overflow-hidden flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar relative z-0">
        <div className="mx-auto h-full w-full">
          {children}
        </div>
      </main>
      
      {/* Mobile Bottom Navigation */}
      <div className="group-has-[#is-room-page]:hidden md:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-background/95 backdrop-blur-xl z-50 pb-[env(safe-area-inset-bottom)]">
        <div className="flex justify-around items-center px-1 py-2">
          {navLinks.map((item) => (
            <Link 
              key={item.href} 
              href={item.href}
              className="flex flex-col items-center gap-1 py-1 px-3 rounded-xl text-muted-foreground hover:text-[#00BC7D] transition-colors"
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[9px] font-bold uppercase tracking-wider text-center leading-none">
                {item.label.split(" ")[0]}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}