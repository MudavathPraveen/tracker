import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star, Flame, Trophy, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const JIKAN = "https://api.jikan.moe/v4";

interface AnimeItem {
  mal_id: number;
  title?: string;
  images?: { jpg?: { large_image_url?: string } };
  score?: number;
  episodes?: number | null;
  year?: number | null;
  genres?: { name: string }[];
  synopsis?: string;
}

type Section = "trending" | "top" | "seasonal" | "movies";

const SECTIONS = [
  { id: "trending", label: "Trending Now", icon: <Flame className="w-4 h-4" /> },
  { id: "top", label: "All-Time Best", icon: <Trophy className="w-4 h-4" /> },
  { id: "seasonal", label: "This Season", icon: <TrendingUp className="w-4 h-4" /> },
  { id: "movies", label: "Movies", icon: <Star className="w-4 h-4" /> },
] as const;

function AnimeCard({ anime, delay = 0 }: { anime: AnimeItem; delay?: number }) {
  const [, setLocation] = useLocation();

  const title = anime?.title || "Unknown Anime";
  const image =
    anime?.images?.jpg?.large_image_url ||
    "https://via.placeholder.com/300x450?text=No+Image";
  const synopsis = anime?.synopsis || "No description available.";
  const genres = anime?.genres || [];
  const score = anime?.score || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      onClick={() => setLocation(`/anime/${anime.mal_id}`)}
      className="group cursor-pointer relative overflow-hidden rounded-xl bg-card border border-border hover:border-primary/40 transition-all hover:shadow-[0_0_20px_rgba(220,20,60,0.15)] hover:scale-[1.02]"
    >
      <div className="relative aspect-[2/3] overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <p className="text-white text-xs line-clamp-3 leading-relaxed">
            {synopsis}
          </p>
        </div>

        {score > 0 && (
          <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
            <span className="text-white text-xs font-bold">
              {score.toFixed(1)}
            </span>
          </div>
        )}
      </div>

      <div className="p-3">
        <h3 className="text-white font-semibold text-sm line-clamp-2 mb-1.5">
          {title}
        </h3>

        <div className="flex items-center gap-2 flex-wrap">
          {anime?.episodes && (
            <span className="text-muted-foreground text-xs">
              {anime.episodes} eps
            </span>
          )}
          {anime?.year && (
            <span className="text-muted-foreground text-xs">
              • {anime.year}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1 mt-2">
          {genres.slice(0, 2).map((g) => (
            <span
              key={g.name}
              className="text-xs bg-white/5 text-muted-foreground px-2 py-0.5 rounded-full"
            >
              {g.name}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function Anime() {
  const [activeSection, setActiveSection] = useState<Section>("trending");
  const [data, setData] = useState<Record<Section, AnimeItem[]>>({
    trending: [],
    top: [],
    seasonal: [],
    movies: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSection = async (section: Section) => {
      try {
        let url = "";
        if (section === "trending") url = `${JIKAN}/top/anime?filter=airing&limit=20`;
        else if (section === "top") url = `${JIKAN}/top/anime?limit=20`;
        else if (section === "seasonal") url = `${JIKAN}/seasons/now?limit=20`;
        else url = `${JIKAN}/top/anime?type=movie&limit=20`;

        const r = await fetch(url);
        const json = await r.json();
        setData((prev) => ({ ...prev, [section]: json?.data || [] }));
      } catch {
        setData((prev) => ({ ...prev, [section]: [] }));
      }
    };

    const load = async () => {
      setLoading(true);
      await fetchSection(activeSection);
      setLoading(false);
    };

    load();
  }, [activeSection]);

  return (
    <div className="min-h-screen pt-24 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-display font-bold text-white mb-2">
            Browse Anime
          </h1>
          <p className="text-muted-foreground">
            Discover trending, top-rated, and seasonal anime
          </p>
        </div>

        <div className="flex gap-2 mb-8 flex-wrap">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                activeSection === s.id
                  ? "bg-primary text-white shadow-[0_0_15px_rgba(220,20,60,0.4)]"
                  : "bg-card border border-border text-muted-foreground hover:text-white hover:border-primary/30"
              }`}
            >
              {s.icon} {s.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <LoadingSpinner />
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {data[activeSection].map((anime, i) => (
              <AnimeCard key={anime.mal_id} anime={anime} delay={i * 0.03} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}