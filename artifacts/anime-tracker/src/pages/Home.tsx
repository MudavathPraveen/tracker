import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { Search, Star } from "lucide-react";
import { useTrendingAnime } from "@/hooks/use-jikan";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { cn } from "@/lib/utils";

function TiltCard({ children, onClick, className }: { children: React.ReactNode; onClick: () => void; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    setRotation({ x: ((y - centerY) / centerY) * -12, y: ((x - centerX) / centerX) * 12 });
  };

  return (
    <motion.div
      ref={ref}
      onClick={onClick}
      className={cn("cursor-pointer relative group", className)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setRotation({ x: 0, y: 0 })}
      animate={{ rotateX: rotation.x, rotateY: rotation.y }}
      transition={{ type: "spring", stiffness: 400, damping: 30, mass: 10 }}
      style={{ transformStyle: "preserve-3d", perspective: "1000px" }}
      whileHover={{ scale: 1.05 }}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: trending, isLoading: isLoadingTrending } = useTrendingAnime();
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 800], [0, 250]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="min-h-screen">
      {/* 3D Parallax Hero */}
      <div className="relative h-[75vh] md:h-[85vh] overflow-hidden flex items-center justify-center">
        <motion.div className="absolute inset-0 z-0" style={{ y: y1 }}>
          <img
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
            alt="TrackFlix Hero"
            className="w-full h-[120%] object-cover object-top opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background/50" />
        </motion.div>

        <motion.div
          className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center"
          style={{ opacity: heroOpacity }}
        >
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl lg:text-8xl font-display font-extrabold text-white mb-6 tracking-tight"
            style={{ textShadow: "0 0 60px rgba(220,20,60,0.3)" }}
          >
            Track Every <span style={{ color: "hsl(var(--primary))" }}>Frame</span>.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-2xl text-white/80 mb-10 max-w-2xl mx-auto font-medium"
          >
            Your cinematic hub for anime discovery, progress tracking, and binge statistics.
          </motion.p>

          {/* Search bar — navigates to search page */}
          <motion.form
            onSubmit={handleSearch}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="relative max-w-2xl mx-auto z-50"
          >
            <div className="relative group">
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-2xl group-focus-within:bg-primary/40 transition-all duration-500" />
              <div className="relative flex items-center bg-card/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl">
                <Search className="w-6 h-6 text-muted-foreground ml-3" />
                <input
                  type="text"
                  placeholder="Search for anime..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-none outline-none text-white px-4 py-3 text-lg placeholder:text-muted-foreground"
                />
                <button
                  type="submit"
                  className="mr-2 px-5 py-2.5 bg-primary text-white font-bold rounded-xl text-sm hover:bg-primary/90 transition-colors flex-shrink-0"
                >
                  Search
                </button>
              </div>
            </div>
          </motion.form>
        </motion.div>
      </div>

      {/* Trending Section */}
      <div className="max-w-7xl mx-auto px-6 py-16 relative z-20">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-3xl font-display font-bold text-white flex items-center gap-3">
            <div className="w-2 h-8 bg-primary rounded-full" style={{ boxShadow: "0 0 10px rgba(220,20,60,0.8)" }} />
            Trending Now
          </h2>
          <button
            onClick={() => setLocation("/search?q=popular")}
            className="text-sm text-muted-foreground hover:text-white transition-colors flex items-center gap-1"
          >
            Browse All →
          </button>
        </div>

        {isLoadingTrending ? (
          <LoadingSpinner size={48} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {trending?.slice(0, 10).map((anime, i) => (
              <motion.div
                key={anime.mal_id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
              >
                <TiltCard
                  onClick={() => setLocation(`/anime/${anime.mal_id}`)}
                  className="h-[280px] sm:h-[320px] rounded-xl overflow-hidden border border-white/5 shadow-xl"
                >
                  <img
                    src={anime.images.webp.large_image_url}
                    alt={anime.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="absolute top-3 left-3 w-8 h-8 rounded-lg bg-black/60 backdrop-blur-md flex items-center justify-center font-bold text-white border border-white/10 text-sm">
                    {i + 1}
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-4 translate-y-1 group-hover:translate-y-0 transition-transform duration-300">
                    <h3 className="font-bold text-white leading-tight mb-1 line-clamp-2 drop-shadow-lg text-sm">{anime.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-white/80 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {anime.score && <span className="flex items-center gap-1"><Star className="w-3 h-3 text-primary fill-primary" /> {anime.score}</span>}
                      <span>{anime.episodes ? `${anime.episodes} EPS` : '? EPS'}</span>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* By Jiraya Industries */}
      <div className="text-center py-8 text-muted-foreground/40 text-xs tracking-widest uppercase">
        Made with ♥ by Jiraya Industries
      </div>
    </div>
  );
}
