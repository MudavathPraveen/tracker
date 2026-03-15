import { useRef, useState } from "react";
import { useGetMe, useGetTrackedAnime, useGetDonations } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Heart, Play, Clock, Film, Share2, Download, Trash2, AlertTriangle, ArrowLeft, CheckCircle2, Tv, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { computeAchievements, ALL_ACHIEVEMENTS, RARITY_STYLES, RARITY_LABEL } from "@/lib/achievements";

function formatTime(totalMins: number) {
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

function StatsShareCard({ user, totalEps, totalMins, animeCount, completed, achievements, onClose }: {
  user: { name: string; email: string };
  totalEps: number;
  totalMins: number;
  animeCount: number;
  completed: number;
  achievements: ReturnType<typeof computeAchievements>;
  onClose: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    const { toPng } = await import("html-to-image");
    const dataUrl = await toPng(cardRef.current, { quality: 1, pixelRatio: 2 });
    const link = document.createElement("a");
    link.download = `trackflix-stats-${user.name.replace(/\s+/g, "-").toLowerCase()}.png`;
    link.href = dataUrl;
    link.click();
  };

  const hours = Math.floor(totalMins / 60);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.8, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 40 }}
        className="flex flex-col items-center gap-4 max-w-xs w-full"
      >
        <div
          ref={cardRef}
          className="w-full bg-black relative overflow-hidden rounded-3xl shadow-2xl"
          style={{ aspectRatio: "9/16", maxHeight: "72vh" }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0f] via-[#120820] to-[#0a0a0f]" />
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          </div>
          <div className="absolute inset-0 opacity-5" style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)",
            backgroundSize: "40px 40px"
          }} />

          <div className="relative z-10 flex flex-col h-full p-6 justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                <Play fill="white" className="w-3.5 h-3.5 text-white ml-0.5" />
              </div>
              <span className="font-display font-black text-lg tracking-widest text-white">TRACK<span className="text-primary">FLIX</span></span>
            </div>

            {/* Avatar + name */}
            <div className="flex flex-col items-center text-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl font-display font-black text-white shadow-[0_0_30px_rgba(220,20,60,0.5)] border-4 border-white/10">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-display font-black text-white">{user.name}</h2>
                <p className="text-white/40 text-xs">My Anime Journey</p>
              </div>

              {/* Stats grid */}
              <div className="w-full grid grid-cols-2 gap-2">
                {[
                  { icon: <Film className="w-4 h-4" />, val: animeCount, label: "Anime" },
                  { icon: <Play className="w-4 h-4" />, val: totalEps, label: "Episodes" },
                  { icon: <CheckCircle2 className="w-4 h-4" />, val: completed, label: "Completed" },
                  { icon: <Clock className="w-4 h-4" />, val: `${hours}h`, label: "Watched" },
                ].map(s => (
                  <div key={s.label} className="bg-white/5 rounded-xl p-3 border border-white/10 flex flex-col items-center">
                    <span className="text-primary mb-1">{s.icon}</span>
                    <div className="text-xl font-display font-black text-white">{s.val}</div>
                    <div className="text-[9px] text-white/40 uppercase tracking-wider">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Big time */}
              <div className="text-center">
                <div className="text-4xl font-display font-black bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent" style={{ WebkitBackgroundClip: "text" }}>
                  {formatTime(totalMins)}
                </div>
                <p className="text-white/30 text-xs mt-1">total watch time</p>
              </div>

              {/* Achievements (top 3) */}
              {achievements.length > 0 && (
                <div className="w-full">
                  <p className="text-white/30 text-[10px] uppercase tracking-widest text-center mb-2">🏆 Achievements</p>
                  <div className="flex gap-2 justify-center flex-wrap">
                    {achievements.slice(0, 4).map(a => (
                      <div key={a.id} className="bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-center">
                        <div className="text-base">{a.icon}</div>
                        <div className="text-[9px] text-white/60 mt-0.5 max-w-[50px] leading-tight">{a.title}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-col items-center gap-1">
              <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <p className="text-white/30 text-[10px] tracking-widest uppercase">Made by Jiraya Industries</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 w-full">
          <button onClick={handleDownload} className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors">
            <Download className="w-4 h-4" /> Download Card
          </button>
          <button onClick={onClose} className="px-4 py-3 bg-card border border-border text-muted-foreground hover:text-white rounded-xl transition-colors">
            Close
          </button>
        </div>
        <p className="text-muted-foreground text-xs text-center">Share on Instagram Stories, WhatsApp or anywhere!</p>
      </motion.div>
    </motion.div>
  );
}

function DeleteAccountModal({ onConfirm, onCancel, isDeleting }: { onConfirm: () => void; onCancel: () => void; isDeleting: boolean }) {
  const [input, setInput] = useState("");
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-card border border-destructive/30 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-destructive" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Delete Account</h2>
            <p className="text-muted-foreground text-sm">This cannot be undone</p>
          </div>
        </div>
        <p className="text-white/70 mb-6 text-sm">All your data will be permanently deleted. Type <span className="font-bold text-white">DELETE</span> to confirm.</p>
        <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Type DELETE to confirm"
          className="w-full bg-background border border-border rounded-lg px-4 py-3 text-white mb-4 focus:outline-none focus:border-destructive/50 text-sm" />
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 bg-card border border-border text-muted-foreground hover:text-white rounded-lg transition-colors font-medium">Cancel</button>
          <button onClick={onConfirm} disabled={input !== "DELETE" || isDeleting}
            className={cn("flex-1 py-3 rounded-lg font-bold transition-colors", input === "DELETE" && !isDeleting ? "bg-destructive text-white" : "bg-destructive/20 text-destructive/40 cursor-not-allowed")}>
            {isDeleting ? "Deleting..." : "Delete Forever"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Profile() {
  const [, setLocation] = useLocation();
  const { data: user, isLoading: userLoading } = useGetMe({ query: { retry: false } });
  const { data: list, isLoading: listLoading } = useGetTrackedAnime();
  const { data: donations, isLoading: donationsLoading } = useGetDonations();
  const [showShareCard, setShowShareCard] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const queryClient = useQueryClient();

  if (userLoading || listLoading || donationsLoading) return <div className="min-h-screen pt-24"><LoadingSpinner size={48} /></div>;

  if (!user) {
    return (
      <div className="min-h-screen pt-32 text-center">
        <h1 className="text-3xl font-bold text-white mb-4">Not Authenticated</h1>
        <Link href="/login" className="text-primary hover:underline">Go to Login</Link>
      </div>
    );
  }

  const totalEps = list?.reduce((s, a) => s + a.currentEpisode, 0) ?? 0;
  const totalMins = list?.reduce((s, a) => s + a.currentEpisode * (a.episodeDurationMin || 24), 0) ?? 0;
  const completed = list?.filter(a => a.status === "completed").length ?? 0;
  const watching = list?.filter(a => a.status === "watching").length ?? 0;

  const earnedAchievements = computeAchievements(list ?? [], donations ?? []);
  const earnedIds = new Set(earnedAchievements.map(a => a.id));

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch("/api/auth/delete-account", { method: "DELETE", credentials: "include" });
      if (res.ok) {
        queryClient.clear();
        sessionStorage.removeItem("tf_landing_seen");
        setLocation("/");
      }
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 md:px-6 max-w-5xl mx-auto">
      {/* Back */}
      <button onClick={() => setLocation("/home")} className="flex items-center gap-2 text-muted-foreground hover:text-white transition-colors mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </button>

      {/* Profile Header */}
      <div className="flex flex-col sm:flex-row items-center gap-6 mb-10 bg-card p-6 md:p-8 rounded-3xl border border-border shadow-xl">
        <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-4xl md:text-5xl font-display font-bold text-white shadow-[0_0_30px_rgba(147,51,234,0.3)] flex-shrink-0">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div className="text-center sm:text-left flex-1">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-1">{user.name}</h1>
          <p className="text-muted-foreground text-sm mb-5">{user.email}</p>
          <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
            <button onClick={() => setShowShareCard(true)} className="flex items-center gap-2 px-4 py-2.5 bg-accent/10 text-accent hover:bg-accent hover:text-white transition-all rounded-lg font-bold border border-accent/30 text-sm">
              <Share2 className="w-4 h-4" /> Share Stats
            </button>
            <button onClick={() => setLocation("/donate")} className="flex items-center gap-2 px-4 py-2.5 bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all rounded-lg font-bold border border-primary/30 text-sm">
              <Heart className="w-4 h-4" /> Support Us
            </button>
            <button onClick={() => setShowDeleteModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-destructive/10 text-destructive hover:bg-destructive hover:text-white transition-all rounded-lg font-bold border border-destructive/30 text-sm">
              <Trash2 className="w-4 h-4" /> Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Film className="w-5 h-5 text-primary" /> Your Statistics</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        {[
          { icon: <Film className="w-5 h-5" />, val: list?.length ?? 0, label: "Total Anime", color: "text-primary" },
          { icon: <Play className="w-5 h-5" />, val: totalEps, label: "Episodes", color: "text-accent" },
          { icon: <CheckCircle2 className="w-5 h-5" />, val: completed, label: "Completed", color: "text-green-400" },
          { icon: <Tv className="w-5 h-5" />, val: watching, label: "Watching", color: "text-blue-400" },
          { icon: <Clock className="w-5 h-5" />, val: formatTime(totalMins), label: "Watch Time", color: "text-yellow-400" },
        ].map((s, i) => (
          <motion.div
            key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-card/50 p-5 rounded-2xl border border-border flex flex-col items-center text-center hover:border-white/20 transition-colors"
          >
            <span className={cn("mb-2", s.color)}>{s.icon}</span>
            <div className="text-2xl font-display font-bold text-white">{s.val}</div>
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mt-1">{s.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Achievements */}
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Trophy className="w-5 h-5 text-yellow-400" /> Achievements</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-10">
        {ALL_ACHIEVEMENTS.map((ach, i) => {
          const earned = earnedIds.has(ach.id);
          return (
            <motion.div
              key={ach.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: earned ? 1 : 0.4, scale: 1 }}
              transition={{ delay: i * 0.04 }}
              className={cn(
                "p-4 rounded-2xl border text-center transition-all relative overflow-hidden",
                earned ? RARITY_STYLES[ach.rarity] : "border-white/5 bg-white/2",
                earned && "shadow-lg"
              )}
            >
              {earned && (
                <div className={cn("absolute inset-0 opacity-5 bg-gradient-to-br", ach.color)} />
              )}
              <div className={cn("text-3xl mb-2", !earned && "grayscale opacity-50")}>{ach.icon}</div>
              <div className={cn("font-bold text-sm mb-1", earned ? "text-white" : "text-white/40")}>{ach.title}</div>
              <div className={cn("text-[10px] uppercase tracking-widest font-bold mb-2", {
                "text-white/30": !earned,
                "text-white/50": earned && ach.rarity === "common",
                "text-blue-400": earned && ach.rarity === "rare",
                "text-purple-400": earned && ach.rarity === "epic",
                "text-yellow-400": earned && ach.rarity === "legendary",
              })}>{RARITY_LABEL[ach.rarity]}</div>
              <p className={cn("text-[10px] leading-tight", earned ? "text-white/50" : "text-white/20")}>{ach.description}</p>
              {earned && (
                <div className="absolute top-2 right-2">
                  <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                    <span className="text-white text-[8px] font-bold">✓</span>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Donations */}
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Heart className="text-primary fill-primary w-5 h-5" /> My Contributions
      </h2>
      <div className="bg-card border border-border rounded-2xl overflow-hidden mb-10">
        {donations?.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            You haven't made any donations yet.
            <button onClick={() => setLocation("/donate")} className="block mx-auto mt-2 text-primary hover:underline text-sm">Make your first donation</button>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {donations?.map(donation => (
              <div key={donation.id} className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:bg-white/5 transition-colors">
                <div>
                  <div className="font-bold text-white text-lg">₹{donation.amount}</div>
                  <div className="text-sm text-muted-foreground">{format(new Date(donation.createdAt), "PPP")}</div>
                  {donation.message && <p className="text-sm text-white/80 mt-2 italic border-l-2 border-primary/50 pl-3">"{donation.message}"</p>}
                </div>
                <div className="px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-xs font-bold uppercase tracking-wide">Confirmed</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showShareCard && (
          <StatsShareCard
            user={user}
            totalEps={totalEps}
            totalMins={totalMins}
            animeCount={list?.length ?? 0}
            completed={completed}
            achievements={earnedAchievements}
            onClose={() => setShowShareCard(false)}
          />
        )}
        {showDeleteModal && (
          <DeleteAccountModal
            onConfirm={handleDeleteAccount}
            onCancel={() => setShowDeleteModal(false)}
            isDeleting={isDeleting}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
