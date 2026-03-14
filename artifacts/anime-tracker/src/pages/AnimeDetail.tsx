import { useState, useMemo } from "react";
import { useParams, useLocation } from "wouter";
import { useAnimeDetail, useAnimeEpisodes } from "@/hooks/use-jikan";
import { useAddTrackedAnime, useGetTrackedAnime, useUpdateTrackedAnime } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Star, Clock, PlayCircle, Plus, Check, Play, ArrowLeft, CheckCheck } from "lucide-react";
import { motion } from "framer-motion";
import { parseDuration, formatTime, cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function AnimeDetail() {
  const { id } = useParams<{ id: string }>();
  const malId = parseInt(id, 10);
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: anime, isLoading } = useAnimeDetail(malId);
  const { data: episodesData } = useAnimeEpisodes(malId);
  
  // Tracked State
  const { data: trackedList } = useGetTrackedAnime();
  const trackedRecord = trackedList?.find(t => t.malId === malId);
  
  const { mutate: addTrack, isPending: isAdding } = useAddTrackedAnime();
  const { mutate: updateTrack, isPending: isUpdating } = useUpdateTrackedAnime();

  // Local state for the calculator (syncs with tracked if exists)
  const durationPerEp = parseDuration(anime?.duration);
  const defaultTotalEps = anime?.episodes || 12; // Fallback
  
  const [watchedEps, setWatchedEps] = useState(trackedRecord?.currentEpisode || 0);

  // Derived calculations
  const totalWatchedMinutes = watchedEps * durationPerEp;
  const percentage = Math.min(100, (watchedEps / defaultTotalEps) * 100);

  const handleUpdateProgress = (newVal: number) => {
    const val = Math.max(0, Math.min(newVal, defaultTotalEps));
    setWatchedEps(val);
    
    if (trackedRecord) {
      updateTrack(
        { 
          id: trackedRecord.id, 
          data: { 
            currentEpisode: val,
            status: val === defaultTotalEps ? "completed" : "watching" 
          }
        },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/anime/tracking"] });
          }
        }
      );
    }
  };

  const handleAddToList = () => {
    if (!anime) return;
    addTrack(
      {
        data: {
          malId: anime.mal_id,
          title: anime.title,
          imageUrl: anime.images.webp.large_image_url,
          totalEpisodes: anime.episodes || 0,
          episodeDurationMin: durationPerEp,
          status: "watching"
        }
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["/api/anime/tracking"] });
          toast({ title: "Added to your list!" });
        },
        onError: () => {
          toast({ title: "Please login first to track anime.", variant: "destructive" });
          setLocation("/login");
        }
      }
    );
  };

  const handleMarkAllWatched = () => {
    handleUpdateProgress(defaultTotalEps);
  };

  if (isLoading || !anime) return <div className="min-h-screen pt-24"><LoadingSpinner size={64} /></div>;

  return (
    <div className="min-h-screen pb-20">
      {/* Back button */}
      <div className="absolute top-20 left-4 z-30">
        <button
          onClick={() => window.history.back()}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/60 backdrop-blur-sm border border-white/10 text-white/80 hover:text-white hover:bg-black/80 transition-all text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
      </div>

      {/* Hero Banner Section */}
      <div className="relative h-[60vh] w-full">
        <div className="absolute inset-0">
          <img 
            src={anime.images.webp.large_image_url} 
            alt={anime.title} 
            className="w-full h-full object-cover blur-sm scale-110 opacity-40" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background to-transparent" />
        </div>
        
        <div className="absolute inset-0 flex items-end">
          <div className="max-w-7xl mx-auto px-6 pb-12 w-full flex flex-col md:flex-row gap-8 items-end">
            <motion.div 
              initial={{ opacity: 0, y: 50, rotateY: 20 }}
              animate={{ opacity: 1, y: 0, rotateY: 0 }}
              transition={{ duration: 0.7 }}
              className="w-48 md:w-64 flex-shrink-0 rounded-xl overflow-hidden shadow-2xl border border-white/10 box-glow z-10"
            >
              <img src={anime.images.webp.large_image_url} alt={anime.title} className="w-full h-auto object-cover" />
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="flex-1 pb-4 z-10"
            >
              <div className="flex items-center gap-3 mb-4">
                {anime.score && (
                  <span className="flex items-center gap-1 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-sm font-bold text-white border border-white/10">
                    <Star className="w-4 h-4 text-primary fill-primary" /> {anime.score}
                  </span>
                )}
                <span className="flex items-center gap-1 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-sm font-bold text-white border border-white/10">
                  <PlayCircle className="w-4 h-4 text-white" /> {anime.episodes ? `${anime.episodes} Episodes` : 'Ongoing'}
                </span>
                <span className="flex items-center gap-1 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-sm font-bold text-white border border-white/10">
                  <Clock className="w-4 h-4 text-white" /> {anime.duration}
                </span>
              </div>
              <h1 className="text-4xl md:text-6xl font-display font-bold text-white mb-4 leading-tight">
                {anime.title}
              </h1>
              
              <div className="flex items-center gap-3 mt-6 flex-wrap">
                {!trackedRecord ? (
                  <button 
                    onClick={handleAddToList}
                    disabled={isAdding}
                    className="flex items-center gap-2 px-6 py-3 bg-white text-black rounded-lg font-bold hover:bg-white/90 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                  >
                    <Plus className="w-5 h-5" /> Add to My List
                  </button>
                ) : (
                  <>
                    <button className="flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg font-bold shadow-[0_0_15px_rgba(220,20,60,0.4)] cursor-default">
                      <Check className="w-5 h-5" /> Tracking Active
                    </button>
                    {watchedEps < defaultTotalEps && (
                      <button
                        onClick={handleMarkAllWatched}
                        className="flex items-center gap-2 px-5 py-3 bg-accent/20 text-accent border border-accent/40 rounded-lg font-bold hover:bg-accent hover:text-white transition-all"
                        title="Mark all episodes as watched"
                      >
                        <CheckCheck className="w-5 h-5" /> Mark All Watched
                      </button>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="text-2xl font-bold mb-4 text-white">Synopsis</h2>
            <p className="text-muted-foreground leading-relaxed text-lg">
              {anime.synopsis || "No synopsis available."}
            </p>
          </section>

          {/* TIME CALCULATOR & PROGRESS UI */}
          <section className="bg-card border border-border/50 rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-[100px] pointer-events-none" />
            
            <div className="relative z-10">
              <h2 className="text-2xl font-display font-bold text-white mb-8 flex items-center gap-2">
                <Play className="w-6 h-6 text-primary fill-primary" /> Watch Progress
              </h2>
              
              {/* Progress Visual */}
              <div className="mb-10">
                <div className="flex justify-between text-sm font-bold text-white mb-3">
                  <span>Progress</span>
                  <span className="text-primary">{Math.round(percentage)}%</span>
                </div>
                <div className="w-full h-4 bg-black/50 rounded-full overflow-hidden border border-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 1, type: "spring" }}
                    className="h-full bg-gradient-to-r from-primary via-accent to-primary relative"
                    style={{ backgroundSize: "200% auto" }}
                  >
                    {/* Glow effect inside bar */}
                    <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]" />
                  </motion.div>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mt-2 font-medium">
                  <span>Ep {watchedEps}</span>
                  <span>Total {defaultTotalEps}</span>
                </div>
              </div>

              {/* Controls & Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">
                    Episodes Watched
                  </label>
                  <div className="flex items-center gap-4 bg-background/50 border border-border rounded-xl p-2">
                    <button 
                      onClick={() => handleUpdateProgress(watchedEps - 1)}
                      className="w-10 h-10 rounded-lg flex items-center justify-center bg-white/5 hover:bg-white/10 text-white font-bold transition-colors"
                    >
                      -
                    </button>
                    <input 
                      type="number" 
                      value={watchedEps}
                      onChange={(e) => handleUpdateProgress(parseInt(e.target.value) || 0)}
                      className="w-full bg-transparent text-center text-2xl font-bold text-white outline-none"
                    />
                    <button 
                      onClick={() => handleUpdateProgress(watchedEps + 1)}
                      className="w-10 h-10 rounded-lg flex items-center justify-center bg-primary hover:bg-primary/80 text-white font-bold transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex flex-col justify-center">
                  <div className="bg-gradient-to-br from-white/5 to-transparent border border-white/10 rounded-xl p-5">
                    <div className="text-sm font-medium text-muted-foreground mb-1">Total Time Watched</div>
                    <div className="text-3xl font-display font-bold text-white text-glow">
                      {formatTime(totalWatchedMinutes)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column - Info & Episodes Sidebar */}
        <div className="space-y-6">
          <div className="bg-card border border-border/50 rounded-xl p-6">
            <h3 className="font-bold text-white mb-4">Information</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between border-b border-border/50 pb-2">
                <span className="text-muted-foreground">Status</span>
                <span className="text-white font-medium capitalize">{anime.score ? "Airing/Finished" : "TBD"}</span>
              </li>
              <li className="flex justify-between border-b border-border/50 pb-2">
                <span className="text-muted-foreground">Genres</span>
                <span className="text-white font-medium text-right max-w-[60%]">
                  {anime.genres.map(g => g.name).join(", ")}
                </span>
              </li>
              <li className="flex justify-between border-b border-border/50 pb-2">
                <span className="text-muted-foreground">Duration</span>
                <span className="text-white font-medium">{anime.duration}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
