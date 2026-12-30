"use client";

import { useMemo, useSyncExternalStore } from "react";
import { Star } from "lucide-react";

const KEY = "griffinkit:favorites";
let fallback: string | undefined;

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(KEY, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(KEY, callback);
  };
}

function snapshot() {
  if (fallback !== undefined) return fallback;
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function useFavorites() {
  const saved = useSyncExternalStore(subscribe, snapshot, () => "");
  return useMemo(() => new Set(saved.split(",").filter(Boolean)), [saved]);
}

export function FavoriteButton({ slug, name }: { slug: string; name: string }) {
  const favorites = useFavorites();
  const active = favorites.has(slug);
  const label = active ? `Remove ${name} from favorites` : `Add ${name} to favorites`;

  function toggle() {
    const next = new Set(favorites);
    if (active) next.delete(slug);
    else next.add(slug);
    const value = Array.from(next).join(",");
    try {
      localStorage.setItem(KEY, value);
      fallback = undefined;
    } catch {
      fallback = value;
    }
    window.dispatchEvent(new Event(KEY));
  }

  return (
    <button type="button" className="favorite-button" aria-label={label} title={label} onClick={toggle}>
      <Star size={16} fill={active ? "currentColor" : "none"} data-active={active} aria-hidden="true" />
    </button>
  );
}
