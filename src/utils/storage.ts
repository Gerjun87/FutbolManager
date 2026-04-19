import { Player } from '../types';

const STORAGE_KEY = 'football-manager-players';

export function loadPlayers(): Player[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Player[];
  } catch {
    return [];
  }
}

export function savePlayers(players: Player[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
  } catch {
    // localStorage no disponible (modo incógnito, etc.)
    console.warn('No se pudo guardar en localStorage');
  }
}
