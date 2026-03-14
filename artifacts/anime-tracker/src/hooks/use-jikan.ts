import { useQuery } from "@tanstack/react-query";

const JIKAN_BASE = "https://api.jikan.moe/v4";

export interface JikanAnime {
  mal_id: number;
  title: string;
  images: {
    webp: {
      image_url: string;
      large_image_url: string;
    };
  };
  synopsis: string;
  episodes: number | null;
  score: number | null;
  year: number | null;
  duration: string;
  genres: Array<{ name: string }>;
  trailer?: {
    youtube_id?: string;
  };
}

export function useTrendingAnime() {
  return useQuery({
    queryKey: ["jikan", "trending"],
    queryFn: async () => {
      const res = await fetch(`${JIKAN_BASE}/top/anime?limit=15&filter=airing`);
      if (!res.ok) throw new Error("Failed to fetch trending anime");
      const data = await res.json();
      return data.data as JikanAnime[];
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}

export function useSearchAnime(query: string) {
  return useQuery({
    queryKey: ["jikan", "search", query],
    queryFn: async () => {
      if (!query) return [];
      const res = await fetch(`${JIKAN_BASE}/anime?q=${encodeURIComponent(query)}&limit=10`);
      if (!res.ok) throw new Error("Failed to search anime");
      const data = await res.json();
      return data.data as JikanAnime[];
    },
    enabled: query.length > 2,
  });
}

export function useAnimeDetail(malId: number) {
  return useQuery({
    queryKey: ["jikan", "anime", malId],
    queryFn: async () => {
      const res = await fetch(`${JIKAN_BASE}/anime/${malId}`);
      if (!res.ok) throw new Error("Failed to fetch anime details");
      const data = await res.json();
      return data.data as JikanAnime;
    },
    enabled: !!malId,
  });
}

export interface JikanEpisode {
  mal_id: number;
  title: string;
  episode: string;
  aired: string;
}

export function useAnimeEpisodes(malId: number) {
  return useQuery({
    queryKey: ["jikan", "episodes", malId],
    queryFn: async () => {
      // Fetching first page of episodes
      const res = await fetch(`${JIKAN_BASE}/anime/${malId}/episodes`);
      if (!res.ok) throw new Error("Failed to fetch episodes");
      const data = await res.json();
      return data.data as JikanEpisode[];
    },
    enabled: !!malId,
  });
}
