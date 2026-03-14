import { useState, useRef } from "react";
import { useLocation, Link } from "wouter";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Search, Play, Star, Clock } from "lucide-react";
import { useTrendingAnime, useSearchAnime } from "@/hooks/use-jikan";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { cn } from "@/lib/utils";

function TiltCard({ children, onClick, className }: { children: React.ReactNode, onClick: () => void, className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -15; // Max 15 deg
    const rotateY = ((x - centerX) / centerX) * 15;
    
    setRotation({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
  };

  return (
    <motion.div
      ref={ref}
      onClick={onClick}
      className={cn("perspective-1000 cursor-pointer relative group", className)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ rotateX: rotation.x, rotateY: rotation.y }}
      transition={{ type: "spring", stiffness: 400, damping: 30, mass: 10 }}
      style={{ transformStyle: "preserve-3d" }}
      whileHover={{ z: 50, scale: 1.05 }}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const [_, setLocation] = useLocation();
  const [query, setQuery] = useState("");
  const { data: trending, isLoading: isLoadingTrending } = useTrendingAnime();
  const { data: searchResults, isLoading: isLoadingSearch } = useSearchAnime(query);

  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 300]);
  const y2 = useTransform(scrollY, [0, 1000], [0, 150]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0]);

  return (
    <div className="min-h-screen">
      {/* 3D Parallax Hero */}
      <div className="relative h-[80vh] md:h-[90vh] overflow-hidden flex items-center justify-center">
        <motion.div 
          className="absolute inset-0 z-0"
          style={{ y: y1 }}
        >
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`}
            alt="Hero Cinematic" 
            className="w-full h-[120%] object-cover object-top opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background/50" />
        </motion.div>

        <motion.div 
          className="relative z-10 w-full max-w-4xl mx-auto px-6 text-center"
          style={{ y: y2, opacity }}
        >
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-7xl lg:text-8xl font-display font-extrabold text-white mb-6 tracking-tight text-glow"
          >
            Track Every <span className="text-gradient">Frame</span>.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-2xl text-white/80 mb-10 max-w-2xl mx-auto font-medium"
          >
            Your cinematic hub for anime discovery, progress tracking, and binge statistics.
          </motion.p>

          <motion.div 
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
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-transparent border-none outline-none text-white px-4 py-3 text-lg placeholder:text-muted-foreground"
                />
              </div>
            </div>

            {/* Search Results Dropdown */}
            <AnimatePresence>
              {query.length > 2 && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 right-0 mt-4 bg-card/95 backdrop-blur-2xl border border-border rounded-2xl shadow-2xl overflow-hidden max-h-[60vh] overflow-y-auto z-50"
                >
                  {isLoadingSearch ? (
                    <LoadingSpinner />
                  ) : searchResults?.length === 0 ? (
                    <div className="p-6 text-center text-muted-foreground">No anime found for "{query}"</div>
                  ) : (
                    <div className="flex flex-col">
                      {searchResults?.map(anime => (
                        <div 
                          key={anime.mal_id}
                          onClick={() => setLocation(`/anime/${anime.mal_id}`)}
                          className="flex items-center gap-4 p-4 hover:bg-white/5 cursor-pointer transition-colors border-b border-border/50 last:border-0 text-left"
                        >
                          <img src={anime.images.webp.image_url} alt={anime.title} className="w-12 h-16 object-cover rounded-md shadow-md" />
                          <div className="flex-1">
                            <h4 className="font-bold text-white line-clamp-1">{anime.title}</h4>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                              <span className="flex items-center gap-1"><Star className="w-3 h-3 text-yellow-500" /> {anime.score || 'N/A'}</span>
                              <span>{anime.episodes ? `${anime.episodes} eps` : 'Ongoing'}</span>
                              <span>{anime.year || ''}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>

      {/* Trending Section */}
      <div className="max-w-7xl mx-auto px-6 py-20 relative z-20">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-3xl font-display font-bold text-white flex items-center gap-3">
            <div className="w-2 h-8 bg-primary rounded-full box-glow" /> Trending Now
          </h2>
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
                  className="h-[300px] sm:h-[350px] rounded-xl overflow-hidden group border border-white/5 shadow-xl"
                >
                  <img 
                    src={anime.images.webp.large_image_url} 
                    alt={anime.title} 
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Rank Badge */}
                  <div className="absolute top-3 left-3 w-8 h-8 rounded-lg bg-black/60 backdrop-blur-md flex items-center justify-center font-bold text-white border border-white/10 shadow-lg">
                    {i + 1}
                  </div>
                  
                  <div className="absolute bottom-0 inset-x-0 p-4 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300" style={{ transformStyle: "preserve-3d", transform: "translateZ(30px)" }}>
                    <h3 className="font-bold text-white leading-tight mb-2 line-clamp-2 drop-shadow-lg">{anime.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-white/80 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-100">
                      <span className="flex items-center gap-1"><Star className="w-3 h-3 text-primary fill-primary" /> {anime.score}</span>
                      <span>{anime.episodes ? `${anime.episodes} EPS` : '? EPS'}</span>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
