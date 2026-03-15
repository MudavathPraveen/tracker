import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Play, LogOut, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import FeedbackModal from "@/components/FeedbackModal";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const { data: user } = useGetMe({ query: { retry: false } });
  const { mutate: logout } = useLogout();
  const queryClient = useQueryClient();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
        setLocation("/");
        sessionStorage.removeItem("tf_landing_seen");
      }
    });
  };

  const navLinks = [
    { href: "/home", label: "Home" },
    { href: "/anime", label: "Anime" },
  ];

  const avatarInitial =
    (user as any)?.avatar
      ? (user as any).avatar
      : ((user as any)?.name?.[0]?.toUpperCase() || "?");

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-background">
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-300 px-4 sm:px-8 py-4 flex items-center justify-between",
          isScrolled
            ? "bg-background/90 backdrop-blur-md border-b border-border/50 shadow-lg"
            : "bg-transparent"
        )}
      >
        <div className="flex items-center gap-8">
          <Link href="/home" className="flex items-center gap-2 group cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center box-glow transition-all group-hover:scale-110">
              <Play fill="currentColor" className="w-4 h-4 text-white ml-0.5" />
            </div>
            <span className="font-display font-bold text-2xl tracking-wider text-white">
              TRACK<span className="text-primary">FLIX</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map(l => (
              <Link
                key={l.href}
                href={l.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-white",
                  location === l.href ? "text-white" : "text-muted-foreground"
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => setLocation("/search")} className="p-2 text-muted-foreground hover:text-white transition-colors">
            <Search className="w-5 h-5" />
          </button>
          <button onClick={() => setFeedbackOpen(true)} className="p-2 text-muted-foreground hover:text-white transition-colors">
            <MessageSquare className="w-5 h-5" />
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <Link href="/profile" className="group cursor-pointer">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-accent to-primary flex items-center justify-center text-white font-bold text-sm border-2 border-transparent group-hover:border-white transition-all shadow-lg">
                  {avatarInitial}
                </div>
              </Link>
              <button onClick={handleLogout} className="text-muted-foreground hover:text-white transition-colors p-2">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login" className="text-sm font-medium text-white hover:text-primary transition-colors">
                Sign In
              </Link>
              <Link href="/register" className="px-4 py-2 rounded-md bg-primary text-white text-sm font-bold hover:bg-primary/90 transition-colors shadow-[0_0_15px_rgba(220,20,60,0.3)]">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="py-8 px-8 border-t border-border/50 mt-auto bg-card/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} <span className="text-white font-semibold">TrackFlix</span>
          </p>
          <button onClick={() => setFeedbackOpen(true)} className="text-sm text-muted-foreground hover:text-white transition-colors flex items-center gap-1">
            <MessageSquare className="w-4 h-4" /> Send Feedback
          </button>
        </div>
      </footer>

      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </div>
  );
}