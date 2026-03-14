import { useRef, useState } from "react";
import { useGetMe, useGetTrackedAnime, useGetDonations } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Heart, Play, Clock, Film, Share2, Download, Trash2, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";

function formatTime(totalMins: number) {
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours === 0) return `${mins}m`;
  return `${hours}h ${mins}m`;
}

function StatsShareCard({ user, totalEps, totalMins, animeCount, onClose }: {
  user: { name: string; email: string };
  totalEps: number;
  totalMins: number;
  animeCount: number;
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
        className="flex flex-col items-center gap-6 max-w-sm w-full"
      >
        {/* The shareable card — Instagram story ratio 9:16 */}
        <div
          ref={cardRef}
          className="w-full bg-black relative overflow-hidden rounded-3xl shadow-2xl"
          style={{ aspectRatio: "9/16", maxHeight: "70vh" }}
        >
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0f] via-[#120820] to-[#0a0a0f]" />
          <div className="absolute inset-0">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          </div>

          {/* Grid pattern overlay */}
          <div className="absolute inset-0 opacity-5" style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)",
            backgroundSize: "40px 40px"
          }} />

          <div className="relative z-10 flex flex-col h-full p-8 justify-between">
            {/* Top: Logo */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Play fill="white" className="w-4 h-4 text-white ml-0.5" />
              </div>
              <span className="font-display font-black text-xl tracking-widest text-white">
                TRACK<span className="text-primary">FLIX</span>
              </span>
            </div>

            {/* Middle: Main stats */}
            <div className="flex flex-col items-center text-center gap-6">
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-4xl font-display font-black text-white shadow-[0_0_40px_rgba(220,20,60,0.5)] border-4 border-white/10">
                {user.name.charAt(0).toUpperCase()}
              </div>

              <div>
                <h2 className="text-3xl font-display font-black text-white mb-1">{user.name}</h2>
                <p className="text-white/40 text-sm">My Anime Journey</p>
              </div>

              {/* Stats */}
              <div className="w-full grid grid-cols-3 gap-3">
                <div className="bg-white/5 rounded-2xl p-4 border border-white/10 flex flex-col items-center">
                  <Film className="w-6 h-6 text-primary mb-2" />
                  <div className="text-2xl font-display font-black text-white">{animeCount}</div>
                  <div className="text-[10px] text-white/50 uppercase tracking-wider mt-1">Anime</div>
                </div>
                <div className="bg-white/5 rounded-2xl p-4 border border-white/10 flex flex-col items-center">
                  <Play className="w-6 h-6 text-accent mb-2" />
                  <div className="text-2xl font-display font-black text-white">{totalEps}</div>
                  <div className="text-[10px] text-white/50 uppercase tracking-wider mt-1">Episodes</div>
                </div>
                <div className="bg-white/5 rounded-2xl p-4 border border-white/10 flex flex-col items-center">
                  <Clock className="w-6 h-6 text-yellow-500 mb-2" />
                  <div className="text-2xl font-display font-black text-white">{hours}</div>
                  <div className="text-[10px] text-white/50 uppercase tracking-wider mt-1">Hours</div>
                </div>
              </div>

              {/* Big time display */}
              <div className="text-center">
                <div className="text-5xl font-display font-black bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent"
                  style={{ WebkitBackgroundClip: "text" }}>
                  {formatTime(totalMins)}
                </div>
                <p className="text-white/40 text-sm mt-2">watched in total</p>
              </div>
            </div>

            {/* Bottom: Branding */}
            <div className="flex flex-col items-center gap-2">
              <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <p className="text-white/30 text-xs tracking-widest uppercase">Made by Jiraya Industries</p>
              <p className="text-white/20 text-[10px]">trackflix.app</p>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 w-full">
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-colors shadow-[0_0_20px_rgba(220,20,60,0.3)]"
          >
            <Download className="w-4 h-4" /> Download Card
          </button>
          <button
            onClick={onClose}
            className="px-4 py-3 bg-card border border-border text-muted-foreground hover:text-white rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
        <p className="text-muted-foreground text-xs text-center">Share this card on Instagram Stories, WhatsApp or anywhere!</p>
      </motion.div>
    </motion.div>
  );
}

function DeleteAccountModal({ onConfirm, onCancel, isDeleting }: { onConfirm: () => void; onCancel: () => void; isDeleting: boolean }) {
  const [input, setInput] = useState("");
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-card border border-destructive/30 rounded-2xl p-8 max-w-md w-full shadow-2xl"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-destructive" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Delete Account</h2>
            <p className="text-muted-foreground text-sm">This cannot be undone</p>
          </div>
        </div>
        <p className="text-white/70 mb-6 text-sm leading-relaxed">
          All your tracked anime, watch progress, and donation history will be permanently deleted. Type <span className="font-bold text-white">DELETE</span> to confirm.
        </p>
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type DELETE to confirm"
          className="w-full bg-background border border-border rounded-lg px-4 py-3 text-white mb-4 focus:outline-none focus:border-destructive/50 placeholder:text-muted-foreground text-sm"
        />
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 bg-card border border-border text-muted-foreground hover:text-white rounded-lg transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={input !== "DELETE" || isDeleting}
            className={cn(
              "flex-1 py-3 rounded-lg font-bold transition-colors",
              input === "DELETE" && !isDeleting
                ? "bg-destructive text-white hover:bg-destructive/80"
                : "bg-destructive/20 text-destructive/40 cursor-not-allowed"
            )}
          >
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

  let totalEps = 0;
  let totalMins = 0;
  list?.forEach(item => {
    totalEps += item.currentEpisode;
    totalMins += item.currentEpisode * (item.episodeDurationMin || 24);
  });

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch("/api/auth/delete-account", { method: "DELETE", credentials: "include" });
      if (res.ok) {
        queryClient.clear();
        setLocation("/");
      }
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-6 max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-center gap-8 mb-12 bg-card p-8 rounded-3xl border border-border shadow-xl">
        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-5xl font-display font-bold text-white shadow-[0_0_30px_rgba(147,51,234,0.3)]">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div className="text-center md:text-left flex-1">
          <h1 className="text-4xl font-display font-bold text-white mb-2">{user.name}</h1>
          <p className="text-muted-foreground mb-6">{user.email}</p>
          <div className="flex flex-wrap gap-3 justify-center md:justify-start">
            <button
              onClick={() => setShowShareCard(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-accent/10 text-accent hover:bg-accent hover:text-white transition-all rounded-lg font-bold border border-accent/30"
            >
              <Share2 className="w-4 h-4" /> Share Stats
            </button>
            <Link href="/donate" className="flex items-center gap-2 px-5 py-2.5 bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all rounded-lg font-bold border border-primary/30">
              <Heart className="w-4 h-4" /> Support Us
            </Link>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-destructive/10 text-destructive hover:bg-destructive hover:text-white transition-all rounded-lg font-bold border border-destructive/30"
            >
              <Trash2 className="w-4 h-4" /> Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <h2 className="text-2xl font-bold text-white mb-6">Your Statistics</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
        <div className="bg-card/50 p-6 rounded-2xl border border-border flex flex-col items-center justify-center text-center hover:border-primary/40 transition-colors">
          <Film className="w-8 h-8 text-primary mb-3" />
          <div className="text-3xl font-display font-bold text-white">{list?.length || 0}</div>
          <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Anime Tracked</div>
        </div>
        <div className="bg-card/50 p-6 rounded-2xl border border-border flex flex-col items-center justify-center text-center hover:border-accent/40 transition-colors">
          <Play className="w-8 h-8 text-accent mb-3" />
          <div className="text-3xl font-display font-bold text-white">{totalEps}</div>
          <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Episodes Watched</div>
        </div>
        <div className="bg-card/50 p-6 rounded-2xl border border-border flex flex-col items-center justify-center text-center hover:border-white/20 transition-colors">
          <Clock className="w-8 h-8 text-yellow-500 mb-3" />
          <div className="text-3xl font-display font-bold text-white">{formatTime(totalMins)}</div>
          <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Time Watched</div>
        </div>
      </div>

      {/* Donations */}
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <Heart className="text-primary fill-primary" /> My Contributions
      </h2>
      <div className="bg-card border border-border rounded-2xl overflow-hidden mb-10">
        {donations?.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            You haven't made any donations yet.
            <Link href="/donate" className="block mt-2 text-primary hover:underline">Make your first donation</Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {donations?.map(donation => (
              <div key={donation.id} className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-white/5 transition-colors">
                <div>
                  <div className="font-bold text-white text-lg">₹{donation.amount}</div>
                  <div className="text-sm text-muted-foreground">{format(new Date(donation.createdAt), "PPP")}</div>
                  {donation.message && (
                    <p className="text-sm text-white/80 mt-2 italic border-l-2 border-primary/50 pl-3">"{donation.message}"</p>
                  )}
                </div>
                <div className="px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-xs font-bold uppercase tracking-wide">Completed</div>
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
            animeCount={list?.length || 0}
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
