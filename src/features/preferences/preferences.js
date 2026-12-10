export const PREFERENCES_KEY = 'xilo-club-preferences-v1';

export function loadPreferences(storage) {
  try {
    const value = JSON.parse(storage.getItem(PREFERENCES_KEY));
    return { guide: typeof value?.guide === 'boolean' ? value.guide : true };
  } catch {
    return { guide: true };
  }
}

export function bindPreferences(player, storage) {
  player.guide = loadPreferences(storage).guide;
  player.audio.muted = !player.guide;
  player.addEventListener('guidechange', () => {
    try {
      storage.setItem(PREFERENCES_KEY, JSON.stringify({ guide: player.guide }));
    } catch {
      /* Playback remains usable when browser storage is unavailable. */
    }
  });
}
