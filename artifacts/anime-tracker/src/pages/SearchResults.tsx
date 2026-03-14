import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Star, Play, ArrowLeft } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { JikanAnime } from "@/hooks/use-jikan";

const JIKAN_BASE = "https://api.jikan.moe/v4";

export default function SearchResults() {
  const [, setLocation] = useLocation();
  const [query, setQuery] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q") || "";
    setInputValue(q);
    setQuery(q);
    setDebouncedQuery(q);
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedQuery(inputValue);
      if (inputValue) {
        const url = new URL(window.location.href);
        url.searchParams.set("q", inputValue);
        window.history.replaceState(null, "", url.toString());
      }
    }, 400);
    return () => clearTimeout(timeout);
  }, [inputValue]);

  const { data: results, isLoading } = useQuery<JikanAnime[]>({
    queryKey: ["jikan", "search", debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery || debouncedQuery.length < 2) return [];
      const res = await fetch(`${JIKAN_BASE}/anime?q=${encodeURIComponent(debouncedQuery)}&limit=20`);
      if (!res.ok) throw new Error("Failed to search");
      const data = await res.json();
      return data.data as JikanAnime[];
    },
    enabled: debouncedQuery.length >= 2,
  });

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 max-w-7xl mx-auto">
      {/* Search Bar */}
      <div className="mb-10">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => window.history.back()}
            className="p-2 rounded-lg bg-card border border-border text-muted-foreground hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-bold text-white">Search Anime</h1>
        </div>

        <div className="relative group max-w-2xl">
          <div className="absolute inset-0 bg-primary/20 blur-xl rounded-2xl group-focus-within:bg-primary/40 transition-all duration-500" />
          <div className="relative flex items-center bg-card/80 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-2xl">
            <Search className="w-6 h-6 text-muted-foreground ml-3 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search for anime..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              autoFocus
              className="w-full bg-transparent border-none outline-none text-white px-4 py-3 text-lg placeholder:text-muted-foreground"
            />
            {inputValue && (
              <button
                onClick={() => { setInputValue(""); setDebouncedQuery(""); }}
                className="mr-3 text-muted-foreground hover:text-white transition-colors text-xl"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size={48} />
        </div>
      ) : debouncedQuery.length < 2 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Search className="w-16 h-16 mx-auto mb-4 opacity-30" />
          <p className="text-xl">Start typing to search for anime...</p>
        </div>
      ) : results && results.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <p className="text-xl">No results found for "<span className="text-white">{debouncedQuery}</span>"</p>
          <p className="mt-2 text-sm">Try a different search term</p>
        </div>
      ) : (
        <>
          <p className="text-muted-foreground mb-6 text-sm">
            {results?.length} results for "<span className="text-white font-medium">{debouncedQuery}</span>"
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
            <AnimatePresence>
              {results?.map((anime, i) => (
                <motion.div
                  key={anime.mal_id}
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className="group cursor-pointer"
                  onClick={() => setLocation(`/anime/${anime.mal_id}`)}
                >
                  <div className="relative rounded-xl overflow-hidden aspect-[3/4] border border-white/5 shadow-lg group-hover:border-primary/50 transition-all duration-300 group-hover:shadow-[0_0_20px_rgba(220,20,60,0.2)]">
                    <img
                      src={anime.images.webp.large_image_url}
                      alt={anime.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80" />

                    {/* Play overlay */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm">
                      <Play className="w-12 h-12 text-white fill-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                    </div>

                    <div className="absolute bottom-0 inset-x-0 p-3">
                      <h3 className="font-bold text-white leading-tight line-clamp-2 text-sm mb-1">{anime.title}</h3>
                      <div className="flex items-center gap-2 text-xs text-white/70">
                        {anime.score && (
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                            {anime.score}
                          </span>
                        )}
                        <span>{anime.episodes ? `${anime.episodes} eps` : 'Ongoing'}</span>
                        {anime.year && <span>{anime.year}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Genre tags */}
                  {anime.genres && anime.genres.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {anime.genres.slice(0, 2).map(g => (
                        <span key={g.name} className="text-[10px] px-2 py-0.5 rounded-full bg-card border border-border text-muted-foreground">
                          {g.name}
                        </span>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}
    </div>
  );
}
