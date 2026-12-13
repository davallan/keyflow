export type GameId = 'boss-raid' | 'word-rain';

export interface TypingGameDef {
  id: GameId;
  name: string;
  tagline: string;
  badge: string;
}

export const TYPING_GAMES: TypingGameDef[] = [
  {
    id: 'boss-raid',
    name: 'KeyBot Boss Raid',
    badge: 'Arcade RPG',
    tagline: 'Battle animated robot bosses using only the keys you have learned',
  },
  {
    id: 'word-rain',
    name: 'Word Rain',
    badge: 'Laser Arcade',
    tagline: 'Zap falling words with LaserBot using only the keys from your lesson',
  },
];
