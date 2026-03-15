import { useState } from "react";
import { useParams } from "wouter";
import { useAnimeDetail } from "@/hooks/use-jikan";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function AnimeDetail() {
  const { id } = useParams<{ id: string }>();
  const malId = parseInt(id || "0", 10);

  const { data: anime, isLoading } = useAnimeDetail(malId);

  if (isLoading || !anime) {
    return (
      <div className="min-h-screen pt-24 flex justify-center items-center">
        <LoadingSpinner size={64} />
      </div>
    );
  }

  const title = anime?.title || "Unknown Anime";
  const image =
    anime?.images?.webp?.large_image_url ||
    "https://via.placeholder.com/600x900?text=No+Image";

  return (
    <div className="min-h-screen pt-24 px-6">
      <div className="max-w-5xl mx-auto">
        <img
          src={image}
          alt={title}
          className="w-full max-w-md rounded-xl mb-6"
        />

        <h1 className="text-4xl font-bold text-white mb-4">{title}</h1>

        <p className="text-muted-foreground leading-relaxed">
          {anime?.synopsis || "No synopsis available."}
        </p>
      </div>
    </div>
  );
}