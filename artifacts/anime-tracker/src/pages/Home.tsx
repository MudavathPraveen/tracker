import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { Film, Play, Clock, CheckCircle2, Tv, ChevronRight, TrendingUp } from "lucide-react";
import { useGetTrackedAnime, useGetMe } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { cn } from "@/lib/utils";
import { computeAchievements, RARITY_STYLES, RARITY_COLOR } from "@/lib/achievements";

function formatTime(m: number) {
  const h = Math.floor(m / 60); const min = m % 60;
  if (h === 0) return `${min}m`;
  if (min === 0) return `${h}h`;
  return `${h}h ${min}m`;
}

export default function Home() {
  const [, setLocation] = useLocation();
  const { data: user } = useGetMe({ query: { retry: false } });
  const { data: list, isLoading } = useGetTrackedAnime();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const welcomeOpacity = useTransform(scrollY, [0, 200], [1, 0]);
  const welcomeY = useTransform(scrollY, [0, 200], [0, -30]);

  const totalEps  = list?.reduce((s, a) => s + a.currentEpisode, 0) ?? 0;
  const totalMins = list?.reduce((s, a) => s + a.currentEpisode * (a.episodeDurationMin || 24), 0) ?? 0;
  const completed = list?.filter(a => a.status === "completed").length ?? 0;
  const watching  = list?.filter(a => a.status === "watching").length ?? 0;
  const achievements = list ? computeAchievements(list, []) : [];
  const watchingList = list?.filter(a => a.status === "watching") ?? [];

  const stats = [
    { icon: <Film className="w-5 h-5" />,         val: list?.length ?? 0,  label: "Total Anime",    color: "bg-primary/20 text-primary"   },
    { icon: <Play className="w-5 h-5" />,          val: totalEps,           label: "Episodes",       color: "bg-accent/20 text-accent"     },
    { icon: <Clock className="w-5 h-5" />,         val: formatTime(totalMins), label: "Watch Time",  color: "bg-yellow-500/20 text-yellow-400" },
    { icon: <CheckCircle2 className="w-5 h-5" />,  val: completed,          label: "Completed",      color: "bg-green-500/20 text-green-400" },
    { icon: <Tv className="w-5 h-5" />,            val: watching,           label: "Watching",       color: "bg-blue-500/20 text-blue-400"  },
  ];

  return (
    <div className="min-h-screen pb-20 pt-20">
      {/* Welcome section — fades out on scroll */}
      <motion.div
        ref={heroRef}
        style={{ opacity: welcomeOpacity, y: welcomeY }}
        className="px-4 md:px-8 max-w-7xl mx-auto pt-6 pb-2 pointer-events-none select-none"
      >
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-2xl md:text-3xl font-display font-bold text-white"
        >
          Welcome back{user ? `, ${user.name.split(" ")[0]}` : ""}
          <span className="text-primary"> 👋</span>
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-muted-foreground text-sm mt-1"
        >
          Your anime journey continues here.
        </motion.p>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-8 space-y-10">

        {/* Stats */}
        {list && list.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" /> Your Stats
              </h2>
              <button onClick={() => setLocation("/profile")} className="text-xs text-muted-foreground hover:text-white flex items-center gap-1 transition-colors">
                View Profile <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  className="bg-card/70 border border-border rounded-2xl p-4 flex flex-col gap-2 hover:border-white/20 transition-colors"
                >
                  <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", s.color)}>
                    {s.icon}
                  </div>
                  <div className="text-xl font-display font-bold text-white">{s.val}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Continue Watching */}
        {watchingList.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <div className="w-1.5 h-5 bg-primary rounded-full" style={{ boxShadow: "0 0 8px rgba(220,20,60,0.8)" }} />
                Continue Watching
              </h2>
              <button onClick={() => setLocation("/mylist")} className="text-xs text-muted-foreground hover:text-white flex items-center gap-1 transition-colors">
                My List <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
              {watchingList.slice(0, 10).map((item, i) => {
                const pct = item.totalEpisodes ? Math.min(100, (item.currentEpisode / item.totalEpisodes) * 100) : 0;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    onClick={() => setLocation(`/anime/${item.malId}`)}
                    className="flex-shrink-0 w-32 cursor-pointer group"
                  >
                    <div className="relative w-32 h-44 rounded-xl overflow-hidden border border-white/5 group-hover:border-primary/50 transition-all mb-2 shadow-lg">
                      {item.imageUrl
                        ? <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        : <div className="w-full h-full bg-card flex items-center justify-center"><Play className="w-8 h-8 text-muted-foreground" /></div>
                      }
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />
                      <div className="absolute bottom-2 inset-x-2">
                        <div className="h-1 bg-white/20 rounded-full overflow-hidden mb-1">
                          <motion.div
                            className="h-full bg-primary rounded-full"
                            initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, delay: i * 0.05 }}
                            style={{ boxShadow: "0 0 4px rgba(220,20,60,0.8)" }}
                          />
                        </div>
                        <div className="flex justify-between text-[9px] text-white/60">
                          <span>Ep {item.currentEpisode}</span><span>{item.totalEpisodes ?? "?"}</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-white text-[11px] font-medium line-clamp-2 leading-snug">{item.title}</p>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}

        {/* Achievements mini strip */}
        {achievements.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white">🏆 Achievements</h2>
              <button onClick={() => setLocation("/profile")} className="text-xs text-muted-foreground hover:text-white flex items-center gap-1 transition-colors">
                View All <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="flex items-center gap-3">
              {achievements.slice(0, 5).map((ach, i) => (
                <motion.div
                  key={ach.id}
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}
                  className={cn("flex-shrink-0 w-16 h-16 rounded-2xl border flex flex-col items-center justify-center gap-0.5 cursor-pointer hover:scale-110 transition-transform", RARITY_STYLES[ach.rarity])}
                  onClick={() => setLocation("/profile")}
                  title={ach.title}
                >
                  <span className="text-xl">{ach.icon}</span>
                  <span className={cn("text-[8px] font-bold uppercase", RARITY_COLOR[ach.rarity])}>{ach.rarity.slice(0,3)}</span>
                </motion.div>
              ))}
              {achievements.length > 5 && (
                <button
                  onClick={() => setLocation("/profile")}
                  className="flex-shrink-0 w-16 h-16 rounded-2xl border border-white/10 bg-white/5 flex flex-col items-center justify-center gap-1 hover:bg-white/10 transition-colors"
                >
                  <span className="text-white font-bold text-sm">+{achievements.length - 5}</span>
                  <span className="text-muted-foreground text-[9px]">more</span>
                </button>
              )}
              {achievements.length === 0 && (
                <p className="text-muted-foreground text-sm">Start watching to unlock achievements!</p>
              )}
            </div>
          </section>
        )}

        {/* Empty state */}
        {!isLoading && (!list || list.length === 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="text-center py-20 bg-card/40 rounded-3xl border border-border"
          >
            <div className="text-6xl mb-4">🎌</div>
            <h2 className="text-2xl font-display font-bold text-white mb-2">Your journey starts here</h2>
            <p className="text-muted-foreground mb-6">Discover and track anime you love.</p>
            <button onClick={() => setLocation("/anime")}
              className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-colors shadow-[0_0_20px_rgba(220,20,60,0.3)]"
            >Discover Anime</button>
          </motion.div>
        )}

        {isLoading && <div className="flex justify-center py-20"><LoadingSpinner size={40} /></div>}
      </div>
    </div>
  );
}
