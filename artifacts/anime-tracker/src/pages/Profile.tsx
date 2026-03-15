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

function safeInitial(name?: string | null) {
  if (!name) return "?";
  return name[0]?.toUpperCase() || "?";
}

function AvatarDisplay({ user }: { user: { name?: string; avatar?: string | null } }) {
  const isEmoji = user.avatar && user.avatar.length <= 4;
  return (
    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-4xl text-white font-bold">
      {isEmoji ? user.avatar : safeInitial(user.name)}
    </div>
  );
}

export default function Profile() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: user, isLoading: userLoading } = useGetMe({ query: { retry: false } });
  const { data: list, isLoading: listLoading } = useGetTrackedAnime();
  const { data: donations, isLoading: donationsLoading } = useGetDonations();

  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (userLoading || listLoading || donationsLoading)
    return <div className="min-h-screen pt-24"><LoadingSpinner size={48} /></div>;

  if (!user)
    return (
      <div className="min-h-screen pt-32 text-center">
        <h1 className="text-3xl font-bold text-white mb-4">Not Authenticated</h1>
        <Link href="/login" className="text-primary hover:underline">Go to Login</Link>
      </div>
    );

  const totalEps = list?.reduce((s, a) => s + a.currentEpisode, 0) ?? 0;
  const totalMins = list?.reduce((s, a) => s + a.currentEpisode * (a.episodeDurationMin || 24), 0) ?? 0;
  const completed = list?.filter(a => a.status === "completed").length ?? 0;

  const earnedAchievements = computeAchievements(list ?? [], donations ?? []);

  const handleDeleteAccount = async () => {
    const res = await fetch("/api/auth/delete-account", { method: "DELETE", credentials: "include" });
    if (res.ok) {
      queryClient.clear();
      setLocation("/");
    }
  };

  return (
    <div className="min-h-screen pt-20 pb-20 px-4 md:px-6 max-w-4xl mx-auto">
      <button onClick={() => setLocation("/home")} className="flex items-center gap-2 text-muted-foreground hover:text-white mb-6">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="flex items-center gap-5 mb-8 bg-card p-6 rounded-3xl border border-border">
        <AvatarDisplay user={user} />
        <div>
          <h1 className="text-3xl font-bold text-white">{user.name || "User"}</h1>
          <p className="text-muted-foreground">{user.email}</p>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="text-lg font-bold text-white mb-4">Stats</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-card p-4 rounded-xl border border-border text-center">
            <Film className="mx-auto mb-2 text-primary" />
            <div className="text-white font-bold">{list?.length ?? 0}</div>
            <div className="text-xs text-muted-foreground">Anime</div>
          </div>
          <div className="bg-card p-4 rounded-xl border border-border text-center">
            <Play className="mx-auto mb-2 text-primary" />
            <div className="text-white font-bold">{totalEps}</div>
            <div className="text-xs text-muted-foreground">Episodes</div>
          </div>
          <div className="bg-card p-4 rounded-xl border border-border text-center">
            <Clock className="mx-auto mb-2 text-primary" />
            <div className="text-white font-bold">{Math.floor(totalMins / 60)}h</div>
            <div className="text-xs text-muted-foreground">Watched</div>
          </div>
        </div>
      </section>

      {donations && donations.length > 0 && (
        <section className="mb-8">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Heart className="w-4 h-4 text-primary fill-primary" /> Donations
          </h2>
          <div className="bg-card border border-border rounded-2xl divide-y divide-border">
            {donations.map(d => (
              <div key={d.id} className="p-4 flex justify-between">
                <div>
                  <div className="text-white font-bold">₹{d.amount}</div>
                  <div className="text-xs text-muted-foreground">{format(new Date(d.createdAt), "PPP")}</div>
                </div>
                <CheckCircle2 className="text-green-500" />
              </div>
            ))}
          </div>
        </section>
      )}

      <button onClick={() => setShowDeleteModal(true)} className="bg-destructive text-white px-6 py-3 rounded-xl font-bold">
        Delete Account
      </button>

      <AnimatePresence>
        {showDeleteModal && (
          <motion.div className="fixed inset-0 bg-black/80 flex items-center justify-center">
            <div className="bg-card p-6 rounded-xl border border-border">
              <h2 className="text-white font-bold mb-4">Confirm Delete</h2>
              <div className="flex gap-3">
                <button onClick={() => setShowDeleteModal(false)} className="px-4 py-2 bg-card border border-border text-white">Cancel</button>
                <button onClick={handleDeleteAccount} className="px-4 py-2 bg-destructive text-white">Delete</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}