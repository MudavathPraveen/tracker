import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function parseDuration(durationString: string | null | undefined): number {
  if (!durationString) return 24; // Default standard anime episode duration
  const match = durationString.match(/(\d+)\s*min/);
  if (match && match[1]) {
    return parseInt(match[1], 10);
  }
  return 24; // fallback
}

export function formatTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}
