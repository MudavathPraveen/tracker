export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  rarity: "common" | "rare" | "epic" | "legendary";
}

export const ALL_ACHIEVEMENTS: Achievement[] = [
  { id: "first_step",    title: "First Step",        description: "Added your very first anime.",                   icon: "🌱", color: "from-green-500 to-emerald-600",   rarity: "common"    },
  { id: "big_3",         title: "Big 3 Conquered",   description: "Completed Naruto, One Piece & Bleach.",          icon: "👑", color: "from-yellow-400 to-orange-500",   rarity: "legendary" },
  { id: "dragon_slayer", title: "Dragon Slayer",      description: "Completed Dragon Ball series.",                  icon: "🐉", color: "from-orange-400 to-yellow-500",   rarity: "epic"      },
  { id: "fairy_fan",     title: "Fairy Fan",          description: "Completed Fairy Tail.",                          icon: "✨", color: "from-pink-400 to-purple-500",     rarity: "rare"      },
  { id: "attack_titan",  title: "Survey Corps",       description: "Completed Attack on Titan.",                     icon: "⚔️", color: "from-slate-500 to-zinc-600",      rarity: "epic"      },
  { id: "night_owl",     title: "Night Owl",          description: "Watched 500+ episodes total.",                   icon: "🦉", color: "from-indigo-500 to-purple-600",   rarity: "rare"      },
  { id: "sleepless",     title: "Sleepless",          description: "Watched 1,000+ episodes — sleep is optional.",   icon: "😴", color: "from-blue-500 to-cyan-600",       rarity: "epic"      },
  { id: "insomniac",     title: "Insomniac",          description: "Watched 2,000+ episodes. Sleep is overrated.",   icon: "🌙", color: "from-purple-500 to-pink-600",     rarity: "legendary" },
  { id: "binge_master",  title: "Binge Master",       description: "Tracked 20+ anime series.",                     icon: "🎯", color: "from-primary to-accent",          rarity: "common"    },
  { id: "completionist", title: "Completionist",      description: "Completed 10+ anime series.",                   icon: "✅", color: "from-primary to-rose-500",        rarity: "rare"      },
  { id: "collector",     title: "Collector",          description: "Tracked 50+ anime.",                            icon: "📚", color: "from-orange-500 to-amber-600",    rarity: "rare"      },
  { id: "time_lord",     title: "Time Lord",          description: "Watched 500+ hours of anime.",                  icon: "⏰", color: "from-teal-500 to-cyan-600",       rarity: "epic"      },
  { id: "supporter",     title: "Supporter",          description: "Made a donation to TrackFlix.",                 icon: "❤️", color: "from-pink-500 to-rose-600",       rarity: "rare"      },
  { id: "shonen_hero",   title: "Shonen Hero",        description: "Completed 5+ shonen anime.",                    icon: "⚡", color: "from-yellow-400 to-primary",      rarity: "epic"      },
  { id: "century_club",  title: "Century Club",       description: "Watched 100+ episodes.",                        icon: "💯", color: "from-cyan-500 to-blue-600",       rarity: "common"    },
];

const BIG_3 = ["naruto", "one piece", "bleach"];
function norm(t: string) { return t.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim(); }

export function computeAchievements(
  list: { title: string; status: string; currentEpisode: number; episodeDurationMin?: number | null }[],
  donations: { amount: number }[]
): Achievement[] {
  const earned: Achievement[] = [];
  const add = (id: string) => { const a = ALL_ACHIEVEMENTS.find(a => a.id === id); if (a) earned.push(a); };

  const totalEps = list.reduce((s, a) => s + a.currentEpisode, 0);
  const totalMins = list.reduce((s, a) => s + a.currentEpisode * (a.episodeDurationMin || 24), 0);
  const completed = list.filter(a => a.status === "completed");
  const completedTitles = completed.map(a => norm(a.title));

  if (list.length >= 1) add("first_step");
  if (totalEps >= 100) add("century_club");
  if (totalEps >= 500) add("night_owl");
  if (totalEps >= 1000) add("sleepless");
  if (totalEps >= 2000) add("insomniac");
  if (list.length >= 20) add("binge_master");
  if (completed.length >= 10) add("completionist");
  if (list.length >= 50) add("collector");
  if (totalMins >= 500 * 60) add("time_lord");
  if (donations.length > 0) add("supporter");

  const hasBig3 = BIG_3.every(b => completedTitles.some(t => t.includes(b)));
  if (hasBig3) add("big_3");

  if (completedTitles.some(t => t.includes("dragon ball"))) add("dragon_slayer");
  if (completedTitles.some(t => t.includes("fairy tail"))) add("fairy_fan");
  if (completedTitles.some(t => t.includes("attack on titan") || t.includes("shingeki"))) add("attack_titan");

  const shonenKeywords = ["naruto", "one piece", "bleach", "dragon ball", "my hero academia", "demon slayer", "fairy tail", "hunter x hunter", "black clover", "jujutsu kaisen"];
  const shonenCount = shonenKeywords.filter(k => completedTitles.some(t => t.includes(k))).length;
  if (shonenCount >= 5) add("shonen_hero");

  return earned;
}

export const RARITY_STYLES: Record<Achievement["rarity"], string> = {
  common:    "border-white/20 bg-white/5",
  rare:      "border-blue-400/40 bg-blue-500/10",
  epic:      "border-purple-400/40 bg-purple-500/10",
  legendary: "border-yellow-400/50 bg-yellow-500/10",
};

export const RARITY_LABEL: Record<Achievement["rarity"], string> = {
  common:    "Common",
  rare:      "Rare",
  epic:      "Epic",
  legendary: "Legendary",
};

export const RARITY_COLOR: Record<Achievement["rarity"], string> = {
  common:    "text-white/50",
  rare:      "text-blue-400",
  epic:      "text-purple-400",
  legendary: "text-yellow-400",
};
