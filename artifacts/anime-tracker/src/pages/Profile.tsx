import { useRef, useState } from "react";
import { useGetMe, useGetTrackedAnime, useGetDonations } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Heart, Play, Clock, Film, Share2, Download, Trash2, AlertTriangle, ArrowLeft, CheckCircle2, X, Pencil, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { computeAchievements, ALL_ACHIEVEMENTS, RARITY_STYLES, RARITY_LABEL, RARITY_COLOR } from "@/lib/achievements";

const AVATAR_EMOJIS = ["😎", "🦊", "🐉", "⚡", "🌙", "🔥", "🎭", "🦁", "🐺", "🌸", "👾", "🎌", "🗡️", "🌊", "🏆", "💀", "🦅", "🎯", "🌟", "🧿"];

function formatTime(m: number) {
  const h = Math.floor(m / 60); const min = m % 60;
  if (h === 0) return `${min}m`;
  if (min === 0) return `${h}h`;
  return `${h}h ${min}m`;
}

function AvatarDisplay({ user, size = "lg" }: { user: { name: string; avatar?: string | null }; size?: "sm" | "lg" }) {
  const isEmoji = user.avatar && user.avatar.length <= 4;
  const cls = size === "lg"
    ? "w-24 h-24 md:w-32 md:h-32 text-4xl md:text-5xl"
    : "w-9 h-9 text-base";
  return (
    <div className={cn("rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center font-display font-bold text-white shadow-[0_0_30px_rgba(147,51,234,0.3)] flex-shrink-0", cls)}>
      {isEmoji ? user.avatar : user.name.charAt(0).toUpperCase()}
    </div>
  );
}

function EditProfileModal({ user, onClose, onSave }: {
  user: { name: string; email: string; avatar?: string | null };
  onClose: () => void;
  onSave: (name: string, avatar: string) => Promise<void>;
}) {
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave(name, avatar);
    setSaving(false);
    onClose();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
        className="bg-card border border-border rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Edit Profile</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground hover:text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>

        {/* Avatar preview */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-4xl shadow-[0_0_20px_rgba(147,51,234,0.4)]">
            {avatar ? avatar : name.charAt(0).toUpperCase()}
          </div>
        </div>

        {/* Emoji picker */}
        <div className="mb-5">
          <label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Pick Avatar Emoji</label>
          <div className="grid grid-cols-10 gap-1.5">
            <button
              onClick={() => setAvatar("")}
              className={cn("w-8 h-8 rounded-lg text-sm flex items-center justify-center border transition-all", !avatar ? "border-primary bg-primary/20" : "border-border bg-card hover:bg-white/10")}
              title="Use initial"
            >
              {name.charAt(0).toUpperCase()}
            </button>
            {AVATAR_EMOJIS.map(e => (
              <button key={e} onClick={() => setAvatar(e)}
                className={cn("w-8 h-8 rounded-lg text-lg flex items-center justify-center border transition-all hover:scale-110", avatar === e ? "border-primary bg-primary/20 scale-110" : "border-border bg-card hover:bg-white/10")}
              >{e}</button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div className="mb-6">
          <label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">Display Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} maxLength={30}
            className="w-full bg-background border border-border rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary transition-all text-sm"
            placeholder="Your name..."
          />
        </div>

        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 bg-card border border-border text-muted-foreground hover:text-white rounded-xl transition-colors font-medium text-sm">Cancel</button>
          <button onClick={handleSave} disabled={!name.trim() || saving}
            className="flex-1 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors disabled:opacity-50 text-sm flex items-center justify-center gap-2"
          >
            {saving ? <LoadingSpinner size={16} /> : <><Check className="w-4 h-4" /> Save</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function AchievementsModal({ earned, onClose }: { earned: Set<string>; onClose: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
        className="bg-card border border-border rounded-3xl p-6 max-w-2xl w-full shadow-2xl max-h-[80vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">🏆 All Achievements</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground hover:text-white transition-colors"><X className="w-5 h-5" /></button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {ALL_ACHIEVEMENTS.map((ach, i) => {
            const isEarned = earned.has(ach.id);
            return (
              <motion.div key={ach.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: isEarned ? 1 : 0.35, scale: 1 }} transition={{ delay: i * 0.03 }}
                className={cn("p-4 rounded-2xl border text-center relative overflow-hidden", isEarned ? RARITY_STYLES[ach.rarity] : "border-white/5 bg-white/2")}
              >
                {isEarned && (
                  <>
                    <div className={cn("absolute inset-0 opacity-5 bg-gradient-to-br", ach.color)} />
                    <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 text-white" />
                    </div>
                  </>
                )}
                <div className={cn("text-3xl mb-2", !isEarned && "grayscale")}>{ach.icon}</div>
                <div className={cn("font-bold text-sm mb-1", isEarned ? "text-white" : "text-white/30")}>{ach.title}</div>
                <div className={cn("text-[10px] uppercase tracking-widest font-bold mb-1", isEarned ? RARITY_COLOR[ach.rarity] : "text-white/20")}>{RARITY_LABEL[ach.rarity]}</div>
                <p className={cn("text-[10px] leading-tight", isEarned ? "text-white/50" : "text-white/15")}>{ach.description}</p>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
}

function StatsShareCard({ user, totalEps, totalMins, animeCount, completed, achievements, onClose }: {
  user: { name: string; avatar?: string | null };
  totalEps: number; totalMins: number; animeCount: number; completed: number;
  achievements: ReturnType<typeof computeAchievements>;
  onClose: () => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const hours = Math.floor(totalMins / 60);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    const { toPng } = await import("html-to-image");
    const dataUrl = await toPng(cardRef.current, { quality: 1, pixelRatio: 2 });
    const link = document.createElement("a");
    link.download = `trackflix-stats-${user.name.replace(/\s+/g, "-").toLowerCase()}.png`;
    link.href = dataUrl;
    link.click();
  };

  const isEmoji = user.avatar && user.avatar.length <= 4;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div initial={{ scale: 0.8, y: 40 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8 }}
        className="flex flex-col items-center gap-4 max-w-xs w-full"
      >
        <div ref={cardRef} className="w-full bg-black relative overflow-hidden rounded-3xl shadow-2xl" style={{ aspectRatio: "9/16", maxHeight: "70vh" }}>
          <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0f] via-[#120820] to-[#0a0a0f]" />
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          </div>
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

          <div className="relative z-10 flex flex-col h-full p-6 justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                <Play fill="white" className="w-3.5 h-3.5 text-white ml-0.5" />
              </div>
              <span className="font-display font-black text-lg tracking-widest text-white">TRACK<span className="text-primary">FLIX</span></span>
            </div>

            <div className="flex flex-col items-center text-center gap-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-4xl shadow-[0_0_30px_rgba(220,20,60,0.5)] border-4 border-white/10">
                {isEmoji ? user.avatar : user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-2xl font-display font-black text-white">{user.name}</h2>
                <p className="text-white/40 text-xs">My Anime Journey</p>
              </div>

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

              <div className="text-center">
                <div className="text-4xl font-display font-black bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent" style={{ WebkitBackgroundClip: "text" }}>
                  {formatTime(totalMins)}
                </div>
                <p className="text-white/30 text-xs mt-1">total watch time</p>
              </div>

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
          <button onClick={onClose} className="px-4 py-3 bg-card border border-border text-muted-foreground hover:text-white rounded-xl transition-colors">Close</button>
        </div>
        <p className="text-muted-foreground text-xs text-center">Share on Instagram Stories, WhatsApp or anywhere!</p>
      </motion.div>
    </motion.div>
  );
}

function DeleteModal({ onConfirm, onCancel, isDeleting }: { onConfirm: () => void; onCancel: () => void; isDeleting: boolean }) {
  const [input, setInput] = useState("");
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
        className="bg-card border border-destructive/30 rounded-2xl p-8 max-w-md w-full shadow-2xl"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center"><AlertTriangle className="w-6 h-6 text-destructive" /></div>
          <div><h2 className="text-xl font-bold text-white">Delete Account</h2><p className="text-muted-foreground text-sm">This cannot be undone</p></div>
        </div>
        <p className="text-white/70 mb-6 text-sm">All data will be permanently deleted. Type <span className="font-bold text-white">DELETE</span> to confirm.</p>
        <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Type DELETE to confirm"
          className="w-full bg-background border border-border rounded-lg px-4 py-3 text-white mb-4 focus:outline-none focus:border-destructive/50 text-sm" />
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 bg-card border border-border text-muted-foreground hover:text-white rounded-lg font-medium">Cancel</button>
          <button onClick={onConfirm} disabled={input !== "DELETE" || isDeleting}
            className={cn("flex-1 py-3 rounded-lg font-bold", input === "DELETE" && !isDeleting ? "bg-destructive text-white" : "bg-destructive/20 text-destructive/40 cursor-not-allowed")}>
            {isDeleting ? "Deleting..." : "Delete Forever"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Profile() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: user, isLoading: userLoading } = useGetMe({ query: { retry: false } });
  const { data: list, isLoading: listLoading } = useGetTrackedAnime();
  const { data: donations, isLoading: donationsLoading } = useGetDonations();

  const [showShareCard, setShowShareCard] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAllAchievements, setShowAllAchievements] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (userLoading || listLoading || donationsLoading) return <div className="min-h-screen pt-24"><LoadingSpinner size={48} /></div>;
  if (!user) return (
    <div className="min-h-screen pt-32 text-center">
      <h1 className="text-3xl font-bold text-white mb-4">Not Authenticated</h1>
      <Link href="/login" className="text-primary hover:underline">Go to Login</Link>
    </div>
  );

  const totalEps  = list?.reduce((s, a) => s + a.currentEpisode, 0) ?? 0;
  const totalMins = list?.reduce((s, a) => s + a.currentEpisode * (a.episodeDurationMin || 24), 0) ?? 0;
  const completed = list?.filter(a => a.status === "completed").length ?? 0;

  const earnedAchievements = computeAchievements(list ?? [], donations ?? []);
  const earnedIds = new Set(earnedAchievements.map(a => a.id));

  const handleSaveProfile = async (name: string, avatar: string) => {
    const res = await fetch("/api/auth/profile", {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, avatar }),
    });
    if (res.ok) queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch("/api/auth/delete-account", { method: "DELETE", credentials: "include" });
      if (res.ok) { queryClient.clear(); sessionStorage.removeItem("tf_landing_seen"); setLocation("/"); }
    } finally { setIsDeleting(false); setShowDeleteModal(false); }
  };

  const completedList = list?.filter(a => a.status === "completed") ?? [];
  const watchingList  = list?.filter(a => a.status === "watching") ?? [];

  return (
    <div className="min-h-screen pt-20 pb-20 px-4 md:px-6 max-w-4xl mx-auto">
      <button onClick={() => setLocation("/home")} className="flex items-center gap-2 text-muted-foreground hover:text-white transition-colors mb-6 text-sm mt-4">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Profile Header */}
      <div className="flex flex-col sm:flex-row items-center gap-5 mb-8 bg-card p-6 rounded-3xl border border-border shadow-xl relative">
        <AvatarDisplay user={user} size="lg" />
        <div className="text-center sm:text-left flex-1">
          <div className="flex items-center gap-2 justify-center sm:justify-start mb-1">
            <h1 className="text-2xl md:text-3xl font-display font-bold text-white">{user.name}</h1>
            <button onClick={() => setShowEditModal(true)} className="p-1.5 text-muted-foreground hover:text-white transition-colors hover:bg-white/10 rounded-lg">
              <Pencil className="w-4 h-4" />
            </button>
          </div>
          <p className="text-muted-foreground text-sm mb-4">{user.email}</p>
          <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
            <button onClick={() => setShowShareCard(true)} className="flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent hover:bg-accent hover:text-white transition-all rounded-lg font-bold border border-accent/30 text-sm">
              <Share2 className="w-4 h-4" /> Share Stats
            </button>
            <button onClick={() => setLocation("/donate")} className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all rounded-lg font-bold border border-primary/30 text-sm">
              <Heart className="w-4 h-4" /> Support Us
            </button>
            <button onClick={() => setShowDeleteModal(true)} className="flex items-center gap-2 px-4 py-2 bg-destructive/10 text-destructive hover:bg-destructive hover:text-white transition-all rounded-lg font-bold border border-destructive/30 text-sm">
              <Trash2 className="w-4 h-4" /> Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Achievements — compact with expand */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-white">🏆 Achievements <span className="text-muted-foreground font-normal text-sm">({earnedAchievements.length}/{ALL_ACHIEVEMENTS.length})</span></h2>
          <button onClick={() => setShowAllAchievements(true)} className="text-xs text-muted-foreground hover:text-white transition-colors flex items-center gap-1">View All</button>
        </div>

        {earnedAchievements.length === 0 ? (
          <div className="text-muted-foreground text-sm py-4 bg-card/30 rounded-2xl border border-border text-center">
            Start watching anime to unlock achievements! 🎌
          </div>
        ) : (
          <div className="flex items-center gap-3 flex-wrap">
            {earnedAchievements.slice(0, 6).map((ach, i) => (
              <motion.div key={ach.id}
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
                className={cn("w-16 h-16 rounded-2xl border flex flex-col items-center justify-center gap-0.5 cursor-pointer hover:scale-110 transition-transform", RARITY_STYLES[ach.rarity])}
                onClick={() => setShowAllAchievements(true)} title={ach.title}
              >
                <span className="text-xl">{ach.icon}</span>
                <span className={cn("text-[8px] font-bold uppercase", RARITY_COLOR[ach.rarity])}>{ach.rarity.slice(0, 3)}</span>
              </motion.div>
            ))}
            {earnedAchievements.length > 6 && (
              <button onClick={() => setShowAllAchievements(true)}
                className="w-16 h-16 rounded-2xl border border-white/10 bg-white/5 flex flex-col items-center justify-center gap-1 hover:bg-white/10 transition-colors"
              >
                <span className="text-white font-bold text-sm">+{earnedAchievements.length - 6}</span>
                <span className="text-muted-foreground text-[9px]">more</span>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Watch Progress */}
      {list && list.length > 0 && (
        <section className="mb-8">
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Play className="w-4 h-4 text-accent" /> Watch Progress
          </h2>

          {/* Watching */}
          {watchingList.length > 0 && (
            <div className="mb-4">
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Currently Watching ({watchingList.length})</p>
              <div className="space-y-2">
                {watchingList.slice(0, 5).map(item => {
                  const pct = item.totalEpisodes ? Math.min(100, (item.currentEpisode / item.totalEpisodes) * 100) : 0;
                  return (
                    <div key={item.id} onClick={() => setLocation(`/anime/${item.malId}`)}
                      className="flex items-center gap-3 bg-card/40 rounded-xl p-3 border border-border hover:border-primary/30 transition-colors cursor-pointer group"
                    >
                      {item.imageUrl && <img src={item.imageUrl} alt="" className="w-10 h-14 object-cover rounded-lg flex-shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium line-clamp-1 group-hover:text-primary transition-colors">{item.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${pct}%`, boxShadow: "0 0 4px rgba(220,20,60,0.8)" }} />
                          </div>
                          <span className="text-[10px] text-muted-foreground flex-shrink-0">Ep {item.currentEpisode}/{item.totalEpisodes ?? "?"}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Completed */}
          {completedList.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Completed ({completedList.length})</p>
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {completedList.slice(0, 10).map(item => (
                  <div key={item.id} onClick={() => setLocation(`/anime/${item.malId}`)}
                    className="flex-shrink-0 w-14 cursor-pointer group"
                  >
                    <div className="w-14 h-20 rounded-lg overflow-hidden border border-accent/30 relative">
                      {item.imageUrl
                        ? <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                        : <div className="w-full h-full bg-card flex items-center justify-center"><CheckCircle2 className="w-5 h-5 text-accent" /></div>
                      }
                      <div className="absolute inset-0 bg-accent/10" />
                    </div>
                  </div>
                ))}
                {completedList.length > 10 && (
                  <button onClick={() => setLocation("/mylist")} className="flex-shrink-0 w-14 h-20 rounded-lg bg-card/50 border border-border flex items-center justify-center">
                    <span className="text-muted-foreground text-xs">+{completedList.length - 10}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Donations */}
      {donations && donations.length > 0 && (
        <section className="mb-8">
          <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2"><Heart className="w-4 h-4 text-primary fill-primary" /> My Contributions</h2>
          <div className="bg-card border border-border rounded-2xl overflow-hidden divide-y divide-border">
            {donations.map(donation => (
              <div key={donation.id} className="p-4 flex justify-between items-center gap-3 hover:bg-white/5 transition-colors">
                <div>
                  <div className="font-bold text-white">₹{donation.amount}</div>
                  <div className="text-xs text-muted-foreground">{format(new Date(donation.createdAt), "PPP")}</div>
                  {donation.message && <p className="text-xs text-white/70 mt-1 italic">"{donation.message}"</p>}
                </div>
                <div className="px-2 py-1 bg-green-500/10 text-green-500 rounded-full text-[10px] font-bold uppercase flex-shrink-0">Confirmed</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <AnimatePresence>
        {showEditModal && <EditProfileModal user={user} onClose={() => setShowEditModal(false)} onSave={handleSaveProfile} />}
        {showAllAchievements && <AchievementsModal earned={earnedIds} onClose={() => setShowAllAchievements(false)} />}
        {showShareCard && (
          <StatsShareCard user={user} totalEps={totalEps} totalMins={totalMins} animeCount={list?.length ?? 0}
            completed={completed} achievements={earnedAchievements} onClose={() => setShowShareCard(false)} />
        )}
        {showDeleteModal && <DeleteModal onConfirm={handleDeleteAccount} onCancel={() => setShowDeleteModal(false)} isDeleting={isDeleting} />}
      </AnimatePresence>
    </div>
  );
}
