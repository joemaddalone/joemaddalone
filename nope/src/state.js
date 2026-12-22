/**
 * Centralized session discovery store.
 * Tracks the three world keys and notifies subscribers on change.
 */

const unlockedWorlds = new Set();
const listeners = new Set();

export const REQUIRED_WORLDS = ["haywoods", "gordys", "jupiters"];

export function markWorldUnlocked(worldId) {
  if (!REQUIRED_WORLDS.includes(worldId) || unlockedWorlds.has(worldId)) return;
  unlockedWorlds.add(worldId);
  listeners.forEach((fn) => fn(getDiscoverySnapshot()));
}

export function unlockAllForTesting() {
  REQUIRED_WORLDS.forEach((id) => unlockedWorlds.add(id));
  listeners.forEach((fn) => fn(getDiscoverySnapshot()));
}

export function isWorldUnlocked(worldId) {
  return unlockedWorlds.has(worldId);
}

export function isSkyUnlocked() {
  return REQUIRED_WORLDS.every((id) => unlockedWorlds.has(id));
}

export function getDiscoverySnapshot() {
  return {
    haywoods: unlockedWorlds.has("haywoods"),
    gordys: unlockedWorlds.has("gordys"),
    jupiters: unlockedWorlds.has("jupiters"),
    count: unlockedWorlds.size,
    total: REQUIRED_WORLDS.length,
    skyReady: isSkyUnlocked()
  };
}

export function subscribeDiscovery(listener) {
  listeners.add(listener);
  listener(getDiscoverySnapshot());
  return () => listeners.delete(listener);
}
