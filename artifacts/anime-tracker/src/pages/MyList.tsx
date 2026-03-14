import { useGetTrackedAnime } from "@workspace/api-client-react";
import { Link } from "wouter";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

export default function MyList() {
  const { data: list, isLoading, isError } = useGetTrackedAnime();

  if (isLoading) return <div className="min-h-screen pt-24"><LoadingSpinner size={48} /></div>;

  if (isError || !list) {
    return (
      <div className="min-h-screen pt-32 px-6 text-center">
        <h1 className="text-3xl font-bold text-white mb-4">Please log in to view your list</h1>
        <Link href="/login" className="px-6 py-3 bg-primary text-white rounded-lg font-bold inline-block">Login</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 px-6 max-w-7xl mx-auto">
      <h1 className="text-4xl font-display font-bold text-white mb-10 flex items-center gap-3">
        <div className="w-2 h-10 bg-primary rounded-full box-glow" /> My Watch List
      </h1>

      {list.length === 0 ? (
        <div className="text-center py-20 bg-card/50 rounded-2xl border border-border">
          <p className="text-xl text-muted-foreground mb-6">Your list is empty. Start tracking some anime!</p>
          <Link href="/" className="px-6 py-3 bg-primary hover:bg-primary/90 transition-colors text-white rounded-lg font-bold inline-block shadow-[0_0_15px_rgba(220,20,60,0.3)]">
            Discover Anime
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {list.map((item, i) => {
            const percentage = item.totalEpisodes ? (item.currentEpisode / item.totalEpisodes) * 100 : 0;
            
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="group relative"
              >
                <Link href={`/anime/${item.malId}`} className="block relative rounded-xl overflow-hidden aspect-[3/4] border border-white/5 shadow-lg group-hover:border-primary/50 transition-colors">
                  <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80" />
                  
                  {/* Play overlay on hover */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm">
                    <Play className="w-12 h-12 text-white fill-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                  </div>

                  <div className="absolute bottom-0 inset-x-0 p-4">
                    <h3 className="font-bold text-white leading-tight line-clamp-2 mb-3">{item.title}</h3>
                    
                    {/* Progress Bar inside card */}
                    <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={cn("h-full", item.status === "completed" ? "bg-accent" : "bg-primary")} 
                        style={{ width: `${Math.min(100, Math.max(0, percentage))}%` }} 
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-white/70 mt-1 font-bold">
                      <span>Ep {item.currentEpisode}</span>
                      <span>{item.totalEpisodes ? item.totalEpisodes : '?'}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  );
}
