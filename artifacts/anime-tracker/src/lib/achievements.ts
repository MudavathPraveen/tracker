export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  rarity: "common" | "rare" | "epic" | "legendary";
}

export const ALL_ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_step",
    title: "First Step",
    description: "Added your first anime to the list.",
    icon: "🌱",
    color: "from-green-500 to-emerald-600",
    rarity: "common",
  },
  {
    id: "big_3",
    title: "Big 3 Conquered",
    description: "Completed Naruto, One Piece & Bleach.",
    icon: "👑",
    color: "from-yellow-400 to-orange-500",
    rarity: "legendary",
  },
  {
    id: "night_owl",
    title: "Night Owl",
    description: "Watched 500+ episodes total.",
    icon: "🦉",
    color: "from-indigo-500 to-purple-600",
    rarity: "rare",
  },
  {
    id: "sleepless",
    title: "Sleepless",
    description: "Watched 1,000+ episodes — do you even sleep?",
    icon: "😴",
    color: "from-blue-500 to-cyan-600",
    rarity: "epic",
  },
  {
    id: "insomniac",
    title: "Insomniac",
    description: "Watched 2,000+ episodes. Sleep is overrated.",
    icon: "🌙",
    color: "from-purple-500 to-pink-600",
    rarity: "legendary",
  },
  {
    id: "completionist",
    title: "Completionist",
    description: "Completed 10+ anime series.",
    icon: "✅",
    color: "from-primary to-rose-500",
    rarity: "rare",
  },
  {
    id: "collector",
    title: "Collector",
    description: "Tracked 50+ anime.",
    icon: "📚",
    color: "from-orange-500 to-amber-600",
    rarity: "rare",
  },
  {
    id: "time_lord",
    title: "Time Lord",
    description: "Watched 500+ hours of anime.",
    icon: "⏰",
    color: "from-teal-500 to-cyan-600",
    rarity: "epic",
  },
  {
    id: "supporter",
    title: "Supporter",
    description: "Made a donation to TrackFlix.",
    icon: "❤️",
    color: "from-pink-500 to-rose-600",
    rarity: "rare",
  },
  {
    id: "binge_master",
    title: "Binge Master",
    description: "Tracked 20+ anime.",
    icon: "🎯",
    color: "from-primary to-accent",
    rarity: "common",
  },
  {
    id: "shonen_hero",
    title: "Shonen Hero",
    description: "Completed 5+ shonen anime.",
    icon: "⚡",
    color: "from-yellow-400 to-primary",
    rarity: "epic",
  },
];

const BIG_3_TITLES = ["naruto", "one piece", "bleach"];

function normalizeTitle(t: string) {
  return t.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
}

export function computeAchievements(
  trackedList: { title: string; status: string; currentEpisode: number; episodeDurationMin?: number | null }[],
  donations: { amount: number }[]
): Achievement[] {
  const earned: Achievement[] = [];
  const add = (id: string) => {
    const a = ALL_ACHIEVEMENTS.find(a => a.id === id);
    if (a) earned.push(a);
  };

  const totalEps = trackedList.reduce((s, a) => s + a.currentEpisode, 0);
  const totalMins = trackedList.reduce((s, a) => s + a.currentEpisode * (a.episodeDurationMin || 24), 0);
  const completed = trackedList.filter(a => a.status === "completed");

  // First Step
  if (trackedList.length >= 1) add("first_step");

  // Big 3 — check if all 3 are completed
  const completedTitles = completed.map(a => normalizeTitle(a.title));
  const hasBig3 = BIG_3_TITLES.every(b3 => completedTitles.some(ct => ct.includes(b3)));
  if (hasBig3) add("big_3");

  // Episode milestones
  if (totalEps >= 500) add("night_owl");
  if (totalEps >= 1000) add("sleepless");
  if (totalEps >= 2000) add("insomniac");

  // Completionist
  if (completed.length >= 10) add("completionist");

  // Collector
  if (trackedList.length >= 50) add("collector");

  // Binge Master
  if (trackedList.length >= 20) add("binge_master");

  // Time Lord
  if (totalMins >= 500 * 60) add("time_lord");

  // Supporter
  if (donations.length > 0) add("supporter");

  return earned;
}

export const RARITY_STYLES: Record<Achievement["rarity"], string> = {
  common: "border-white/20 bg-white/5",
  rare: "border-blue-400/40 bg-blue-500/10",
  epic: "border-purple-400/40 bg-purple-500/10",
  legendary: "border-yellow-400/50 bg-yellow-500/10",
};

export const RARITY_LABEL: Record<Achievement["rarity"], string> = {
  common: "Common",
  rare: "Rare",
  epic: "Epic",
  legendary: "Legendary",
};
