import { useState } from "react";
import { useGetTrackedAnime, useDeleteTrackedAnime, useUpdateTrackedAnime } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Trash2, CheckSquare, Square, Minus, Plus, X, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

export default function MyList() {
  const [, setLocation] = useLocation();
  const { data: list, isLoading, isError } = useGetTrackedAnime();
  const { mutate: deleteAnime } = useDeleteTrackedAnime();
  const { mutate: updateAnime } = useUpdateTrackedAnime();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [selectMode, setSelectMode] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  if (isLoading) return <div className="min-h-screen pt-24"><LoadingSpinner size={48} /></div>;

  if (isError || !list) {
    return (
      <div className="min-h-screen pt-32 px-6 text-center">
        <h1 className="text-3xl font-bold text-white mb-4">Please log in to view your list</h1>
        <Link href="/login" className="px-6 py-3 bg-primary text-white rounded-lg font-bold inline-block">Login</Link>
      </div>
    );
  }

  const allIds = new Set(list.map(a => a.id));
  const allSelected = list.length > 0 && selected.size === list.length;

  const toggleSelectMode = () => {
    setSelectMode(s => !s);
    setSelected(new Set());
  };

  const toggleItem = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const selectAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(allIds));
  };

  const deleteSelected = () => {
    selected.forEach(id => {
      deleteAnime({ id }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/anime/tracking"] })
      });
    });
    setSelected(new Set());
    setSelectMode(false);
  };

  const deleteOne = (id: number) => {
    setDeletingId(id);
    deleteAnime({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/anime/tracking"] });
        setDeletingId(null);
      }
    });
  };

  const adjustEpisode = (item: typeof list[0], delta: number) => {
    const newEp = Math.max(0, Math.min(item.totalEpisodes || 9999, item.currentEpisode + delta));
    updateAnime({ id: item.id, data: { currentEpisode: newEp } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/anime/tracking"] })
    });
  };

  return (
    <div className="min-h-screen pt-24 pb-20 px-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setLocation("/home")}
            className="p-2 rounded-full bg-card border border-border hover:bg-white/10 transition-colors text-muted-foreground hover:text-white"
            title="Go back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-4xl font-display font-bold text-white flex items-center gap-3">
            <div className="w-2 h-10 bg-primary rounded-full box-glow" /> My Watch List
            <span className="text-lg font-normal text-muted-foreground ml-2">({list.length})</span>
          </h1>
        </div>

        {list.length > 0 && (
          <div className="flex items-center gap-3">
            <AnimatePresence>
              {selectMode && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-2"
                >
                  <button
                    onClick={selectAll}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card hover:bg-white/5 transition-colors text-sm font-medium text-white"
                  >
                    {allSelected ? <CheckSquare className="w-4 h-4 text-primary" /> : <Square className="w-4 h-4" />}
                    {allSelected ? "Deselect All" : "Select All"}
                  </button>
                  {selected.size > 0 && (
                    <button
                      onClick={deleteSelected}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg bg-destructive/20 border border-destructive/50 text-destructive hover:bg-destructive hover:text-white transition-all text-sm font-bold"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove {selected.size}
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            <button
              onClick={toggleSelectMode}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-colors",
                selectMode
                  ? "border-primary/50 bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground hover:text-white"
              )}
            >
              {selectMode ? <X className="w-4 h-4" /> : <CheckSquare className="w-4 h-4" />}
              {selectMode ? "Cancel" : "Select"}
            </button>
          </div>
        )}
      </div>

      {list.length === 0 ? (
        <div className="text-center py-20 bg-card/50 rounded-2xl border border-border">
          <p className="text-xl text-muted-foreground mb-6">Your list is empty. Start tracking some anime!</p>
          <Link href="/anime" className="px-6 py-3 bg-primary hover:bg-primary/90 transition-colors text-white rounded-lg font-bold inline-block shadow-[0_0_15px_rgba(220,20,60,0.3)]">
            Discover Anime
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          <AnimatePresence>
            {list.map((item, i) => {
              const percentage = item.totalEpisodes ? (item.currentEpisode / item.totalEpisodes) * 100 : 0;
              const isSelected = selected.has(item.id);
              const isDeleting = deletingId === item.id;

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: isDeleting ? 0.4 : 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className={cn("group relative", selectMode && "cursor-pointer")}
                  onClick={selectMode ? () => toggleItem(item.id) : undefined}
                >
                  {/* Select Checkbox */}
                  <AnimatePresence>
                    {selectMode && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="absolute top-2 left-2 z-20"
                      >
                        <div className={cn(
                          "w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors shadow-lg",
                          isSelected ? "bg-primary border-primary" : "bg-black/60 border-white/60 backdrop-blur-sm"
                        )}>
                          {isSelected && <span className="text-white text-xs font-bold">✓</span>}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Delete button (non-select mode) */}
                  {!selectMode && (
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteOne(item.id); }}
                      className="absolute top-2 right-2 z-20 w-7 h-7 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-white/60 hover:text-red-400 hover:bg-red-500/20 transition-all opacity-0 group-hover:opacity-100 flex items-center justify-center"
                      title="Remove from list"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}

                  <div className={cn(
                    "relative rounded-xl overflow-hidden aspect-[3/4] border shadow-lg transition-all duration-300",
                    isSelected ? "border-primary shadow-[0_0_20px_rgba(220,20,60,0.4)]" : "border-white/5 group-hover:border-primary/50",
                    selectMode && isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
                  )}>
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full bg-card flex items-center justify-center">
                        <Play className="w-12 h-12 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80" />

                    {!selectMode && (
                      <Link href={`/anime/${item.malId}`} className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30 backdrop-blur-sm">
                        <Play className="w-12 h-12 text-white fill-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                      </Link>
                    )}

                    <div className="absolute bottom-0 inset-x-0 p-4">
                      <h3 className="font-bold text-white leading-tight line-clamp-2 mb-3 text-sm">{item.title}</h3>

                      {/* Progress Bar */}
                      <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden mb-1">
                        <motion.div
                          className={cn("h-full rounded-full", item.status === "completed" ? "bg-accent" : "bg-primary")}
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, Math.max(0, percentage))}%` }}
                          transition={{ duration: 0.5 }}
                          style={{ boxShadow: item.status === "completed" ? "0 0 6px rgba(147,51,234,0.8)" : "0 0 6px rgba(220,20,60,0.8)" }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] text-white/70 font-bold">
                        <span>Ep {item.currentEpisode}</span>
                        <span>{item.totalEpisodes ?? '?'}</span>
                      </div>

                      {/* Episode controls */}
                      {!selectMode && (
                        <div className="flex items-center justify-between mt-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.preventDefault()}>
                          <button
                            onClick={(e) => { e.stopPropagation(); adjustEpisode(item, -1); }}
                            className="w-7 h-7 rounded-full bg-black/60 border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs text-white/80 font-bold">Update Ep</span>
                          <button
                            onClick={(e) => { e.stopPropagation(); adjustEpisode(item, 1); }}
                            className="w-7 h-7 rounded-full bg-primary/80 border border-primary flex items-center justify-center text-white hover:bg-primary transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Status badge */}
                  <div className={cn(
                    "mt-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full w-fit",
                    item.status === "completed" ? "bg-accent/20 text-accent" :
                    item.status === "dropped" ? "bg-destructive/20 text-destructive" :
                    "bg-primary/20 text-primary"
                  )}>
                    {item.status}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
