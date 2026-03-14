import { useGetMe, useGetTrackedAnime, useGetDonations } from "@workspace/api-client-react";
import { Link } from "wouter";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Heart, Play, Clock, Film } from "lucide-react";
import { formatTime } from "@/lib/utils";
import { format } from "date-fns";

export default function Profile() {
  const { data: user, isLoading: userLoading } = useGetMe({ query: { retry: false } });
  const { data: list, isLoading: listLoading } = useGetTrackedAnime();
  const { data: donations, isLoading: donationsLoading } = useGetDonations();

  if (userLoading || listLoading || donationsLoading) return <div className="min-h-screen pt-24"><LoadingSpinner size={48} /></div>;

  if (!user) {
    return (
      <div className="min-h-screen pt-32 text-center">
        <h1 className="text-3xl font-bold text-white mb-4">Not Authenticated</h1>
        <Link href="/login" className="text-primary hover:underline">Go to Login</Link>
      </div>
    );
  }

  // Calculate total stats
  let totalEps = 0;
  let totalMins = 0;
  list?.forEach(item => {
    totalEps += item.currentEpisode;
    totalMins += item.currentEpisode * (item.episodeDurationMin || 24);
  });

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
          <div className="flex flex-wrap gap-4 justify-center md:justify-start">
            <Link href="/donate" className="flex items-center gap-2 px-5 py-2.5 bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all rounded-lg font-bold border border-primary/30">
              <Heart className="w-4 h-4" /> Support Us
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <h2 className="text-2xl font-bold text-white mb-6">Your Statistics</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
        <div className="bg-card/50 p-6 rounded-2xl border border-border flex flex-col items-center justify-center text-center">
          <Film className="w-8 h-8 text-primary mb-3" />
          <div className="text-3xl font-display font-bold text-white">{list?.length || 0}</div>
          <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Anime Tracked</div>
        </div>
        <div className="bg-card/50 p-6 rounded-2xl border border-border flex flex-col items-center justify-center text-center">
          <Play className="w-8 h-8 text-accent mb-3" />
          <div className="text-3xl font-display font-bold text-white">{totalEps}</div>
          <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Episodes Watched</div>
        </div>
        <div className="bg-card/50 p-6 rounded-2xl border border-border flex flex-col items-center justify-center text-center">
          <Clock className="w-8 h-8 text-white mb-3 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
          <div className="text-3xl font-display font-bold text-white">{formatTime(totalMins)}</div>
          <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mt-1">Time Wasted</div>
        </div>
      </div>

      {/* Donations List */}
      <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <Heart className="text-primary fill-primary" /> My Contributions
      </h2>
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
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
                  <div className="text-sm text-muted-foreground">
                    {format(new Date(donation.createdAt), "PPP")}
                  </div>
                  {donation.message && (
                    <p className="text-sm text-white/80 mt-2 italic border-l-2 border-primary/50 pl-3">"{donation.message}"</p>
                  )}
                </div>
                <div className="px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-xs font-bold uppercase tracking-wide">
                  Completed
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
