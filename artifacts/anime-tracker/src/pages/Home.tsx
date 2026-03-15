import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Search, Star, Film, Play, Clock, CheckCircle2, Tv, TrendingUp, ChevronRight } from "lucide-react";
import { useTrendingAnime } from "@/hooks/use-jikan";
import { useGetTrackedAnime, useGetMe } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { cn } from "@/lib/utils";
import { computeAchievements, RARITY_STYLES, RARITY_LABEL } from "@/lib/achievements";

function formatTime(totalMins: number) {
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

function StatCard({ icon, value, label, color, delay }: { icon: React.ReactNode; value: string | number; label: string; color: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-card border border-border rounded-2xl p-5 flex items-center gap-4 hover:border-white/20 transition-colors"
    >
      <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0", color)}>
        {icon}
      </div>
      <div>
        <div className="text-2xl font-display font-bold text-white">{value}</div>
        <div className="text-xs text-muted-foreground uppercase tracking-wider">{label}</div>
      </div>
    </motion.div>
  );
}

function TiltCard({ children, onClick, className }: { children: React.ReactNode; onClick: () => void; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setRotation({ x: ((y - rect.height / 2) / (rect.height / 2)) * -10, y: ((x - rect.width / 2) / (rect.width / 2)) * 10 });
  };
  return (
    <motion.div
      ref={ref} onClick={onClick}
      className={cn("cursor-pointer relative group", className)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setRotation({ x: 0, y: 0 })}
      animate={{ rotateX: rotation.x, rotateY: rotation.y }}
      transition={{ type: "spring", stiffness: 400, damping: 30, mass: 10 }}
      style={{ transformStyle: "preserve-3d" }}
      whileHover={{ scale: 1.04 }}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: user } = useGetMe({ query: { retry: false } });
  const { data: trending, isLoading: trendingLoading } = useTrendingAnime();
  const { data: list } = useGetTrackedAnime();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) setLocation(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const totalEps = list?.reduce((s, a) => s + a.currentEpisode, 0) ?? 0;
  const totalMins = list?.reduce((s, a) => s + a.currentEpisode * (a.episodeDurationMin || 24), 0) ?? 0;
  const completed = list?.filter(a => a.status === "completed").length ?? 0;
  const watching = list?.filter(a => a.status === "watching").length ?? 0;
  const totalAnime = list?.length ?? 0;

  const achievements = list ? computeAchievements(list, []) : [];

  return (
    <div className="min-h-screen pb-20">
      {/* Hero search bar */}
      <div className="relative h-[40vh] md:h-[50vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-primary/15 blur-[120px] rounded-full" />
        </div>
        <div className="relative z-10 w-full max-w-3xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-muted-foreground text-sm font-medium uppercase tracking-widest mb-3"
          >
            Welcome back{user ? `, ${user.name.split(" ")[0]}` : ""} 👋
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-display font-extrabold text-white mb-8"
          >
            Track Every <span className="text-primary">Frame</span>.
          </motion.h1>

          <motion.form
            onSubmit={handleSearch}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="relative max-w-2xl mx-auto"
          >
            <div className="relative flex items-center bg-card/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl focus-within:border-primary/40 transition-colors">
              <Search className="w-5 h-5 text-muted-foreground ml-3 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search anime..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none outline-none text-white px-4 py-3 placeholder:text-muted-foreground"
              />
              <button type="submit" className="mr-2 px-5 py-2.5 bg-primary text-white font-bold rounded-xl text-sm hover:bg-primary/90 transition-colors flex-shrink-0">
                Search
              </button>
            </div>
          </motion.form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Stats Dashboard */}
        {list && list.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" /> Your Stats
              </h2>
              <button onClick={() => setLocation("/mylist")} className="text-sm text-muted-foreground hover:text-white transition-colors flex items-center gap-1">
                My List <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
              <StatCard icon={<Film className="w-6 h-6 text-white" />} value={totalAnime} label="Total Anime" color="bg-primary/20" delay={0} />
              <StatCard icon={<Play className="w-6 h-6 text-white" />} value={totalEps} label="Episodes" color="bg-accent/20" delay={0.05} />
              <StatCard icon={<Clock className="w-6 h-6 text-white" />} value={formatTime(totalMins)} label="Watch Time" color="bg-yellow-500/20" delay={0.1} />
              <StatCard icon={<CheckCircle2 className="w-6 h-6 text-white" />} value={completed} label="Completed" color="bg-green-500/20" delay={0.15} />
              <StatCard icon={<Tv className="w-6 h-6 text-white" />} value={watching} label="Watching" color="bg-blue-500/20" delay={0.2} />
            </div>
          </section>
        )}

        {/* Currently Watching */}
        {list && list.filter(a => a.status === "watching").length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <div className="w-2 h-6 bg-primary rounded-full" style={{ boxShadow: "0 0 8px rgba(220,20,60,0.8)" }} /> Continue Watching
              </h2>
              <button onClick={() => setLocation("/mylist")} className="text-sm text-muted-foreground hover:text-white transition-colors flex items-center gap-1">
                View All <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-3 -mx-1 px-1 scrollbar-hide">
              {list.filter(a => a.status === "watching").slice(0, 8).map((item, i) => {
                const pct = item.totalEpisodes ? Math.min(100, (item.currentEpisode / item.totalEpisodes) * 100) : 0;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => setLocation(`/anime/${item.malId}`)}
                    className="flex-shrink-0 w-36 cursor-pointer group"
                  >
                    <div className="relative w-36 h-48 rounded-xl overflow-hidden border border-white/5 group-hover:border-primary/50 transition-all mb-2">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="w-full h-full bg-card flex items-center justify-center"><Play className="w-8 h-8 text-muted-foreground" /></div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                      <div className="absolute bottom-2 inset-x-2">
                        <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="flex justify-between text-[9px] text-white/60 mt-1">
                          <span>Ep {item.currentEpisode}</span>
                          <span>{item.totalEpisodes ?? "?"}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-white text-xs font-medium line-clamp-2 leading-snug">{item.title}</p>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* Achievements preview */}
        {achievements.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                🏆 Achievements
              </h2>
              <button onClick={() => setLocation("/profile")} className="text-sm text-muted-foreground hover:text-white transition-colors flex items-center gap-1">
                View All <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {achievements.slice(0, 6).map((ach, i) => (
                <motion.div
                  key={ach.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }}
                  className={cn("flex-shrink-0 w-40 p-4 rounded-2xl border text-center", RARITY_STYLES[ach.rarity])}
                >
                  <div className="text-3xl mb-2">{ach.icon}</div>
                  <div className="text-white font-bold text-sm mb-1">{ach.title}</div>
                  <div className={cn("text-[10px] uppercase tracking-widest font-bold", {
                    "text-white/50": ach.rarity === "common",
                    "text-blue-400": ach.rarity === "rare",
                    "text-purple-400": ach.rarity === "epic",
                    "text-yellow-400": ach.rarity === "legendary",
                  })}>{RARITY_LABEL[ach.rarity]}</div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Trending Section */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <div className="w-2 h-6 bg-primary rounded-full" style={{ boxShadow: "0 0 8px rgba(220,20,60,0.8)" }} /> Trending Now
            </h2>
            <button onClick={() => setLocation("/anime")} className="text-sm text-muted-foreground hover:text-white transition-colors flex items-center gap-1">
              Browse All <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {trendingLoading ? (
            <div className="flex justify-center py-12"><LoadingSpinner size={40} /></div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {trending?.slice(0, 10).map((anime, i) => (
                <TiltCard
                  key={anime.mal_id}
                  onClick={() => setLocation(`/anime/${anime.mal_id}`)}
                  className="h-[240px] sm:h-[280px] rounded-xl overflow-hidden border border-white/5 shadow-xl"
                >
                  <img src={anime.images.webp.large_image_url} alt={anime.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-80" />
                  <div className="absolute top-2 left-2 w-7 h-7 rounded-lg bg-black/60 flex items-center justify-center font-bold text-white text-xs border border-white/10">
                    {i + 1}
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-3 translate-y-1 group-hover:translate-y-0 transition-transform">
                    <h3 className="font-bold text-white text-xs line-clamp-2 mb-1">{anime.title}</h3>
                    <div className="flex items-center gap-2 text-[10px] text-white/70 opacity-0 group-hover:opacity-100 transition-opacity">
                      {anime.score && <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-primary fill-primary" />{anime.score}</span>}
                      <span>{anime.episodes ? `${anime.episodes} eps` : "?"}</span>
                    </div>
                  </div>
                </TiltCard>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="text-center py-6 text-muted-foreground/30 text-xs tracking-widest uppercase">
        Made with ♥ by Jiraya Industries
      </div>
    </div>
  );
}
