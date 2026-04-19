import { motion } from 'framer-motion';
import { Player, Position } from '../types';

interface PlayerCardProps {
  player: Player;
  onRemove?: (id: string) => void;
  teamColor?: 'green' | 'white' | null;
  index?: number;
}

const POSITION_STYLES: Record<Position, { bg: string; text: string; glow: string; label: string }> = {
  GK:  { bg: 'rgba(255,140,0,0.12)',  text: '#ff8c00', glow: 'rgba(255,140,0,0.5)',  label: 'GK' },
  DEF: { bg: 'rgba(68,153,255,0.12)', text: '#4499ff', glow: 'rgba(68,153,255,0.5)', label: 'DEF' },
  MID: { bg: 'rgba(57,255,20,0.08)',  text: '#39FF14', glow: 'rgba(57,255,20,0.5)',  label: 'MID' },
  FWD: { bg: 'rgba(255,60,60,0.12)',  text: '#ff4444', glow: 'rgba(255,60,60,0.5)',  label: 'FWD' },
};

const AVATAR_COLORS: Record<Position, string> = {
  GK:  'from-orange-900 to-orange-700',
  DEF: 'from-blue-900 to-blue-700',
  MID: 'from-green-900 to-green-700',
  FWD: 'from-red-900 to-red-700',
};

const AVATAR_EMOJIS: Record<Position, string> = {
  GK: '🧤', DEF: '🛡️', MID: '⚡', FWD: '🎯',
};

function StarRating({ rating, max = 10 }: { rating: number; max?: number }) {
  const stars = 5;
  const filledStars = Math.round((rating / max) * stars);
  return (
    <div className="flex gap-0.5 items-center">
      {Array.from({ length: stars }).map((_, i) => (
        <svg
          key={i}
          className={`w-3 h-3 ${i < filledStars ? 'star-filled' : 'star-empty'}`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
      <span className="text-xs ml-1 font-mono-tech" style={{ color: '#39FF14', fontSize: '10px' }}>
        {rating}
      </span>
    </div>
  );
}

export function PlayerCard({ player, onRemove, teamColor, index = 0 }: PlayerCardProps) {
  const pos = POSITION_STYLES[player.position];

  const borderColor = teamColor === 'green'
    ? 'rgba(57,255,20,0.45)'
    : teamColor === 'white'
    ? 'rgba(180,180,255,0.45)'
    : 'rgba(57,255,20,0.2)';

  const glowColor = teamColor === 'green'
    ? '0 0 16px rgba(57,255,20,0.18)'
    : teamColor === 'white'
    ? '0 0 16px rgba(180,180,255,0.18)'
    : 'none';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.3), ease: 'easeOut' }}
      className="relative rounded-xl overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #0d0d0d 0%, #111111 100%)',
        border: `1px solid ${borderColor}`,
        boxShadow: glowColor,
      }}
    >
      {/* Top accent */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{ background: `linear-gradient(90deg, transparent, ${pos.text}, transparent)` }}
      />

      {/* Watermark */}
      <div
        className="absolute top-1 right-2 font-orbitron font-black text-4xl opacity-5 select-none pointer-events-none"
        style={{ color: pos.text }}
      >
        {pos.label}
      </div>

      <div className="p-3">
        {/* Top row: number + badge */}
        <div className="flex items-start justify-between mb-2">
          <span className="font-orbitron font-black text-xl opacity-20">#{player.number}</span>
          <span
            className="text-xs font-orbitron font-bold px-1.5 py-0.5 rounded"
            style={{ background: pos.bg, color: pos.text, border: `1px solid ${pos.text}55` }}
          >
            {pos.label}
          </span>
        </div>

        {/* Avatar */}
        <div className="flex justify-center mb-2">
          <div
            className={`w-12 h-12 rounded-full bg-gradient-to-br ${AVATAR_COLORS[player.position]} flex items-center justify-center text-xl`}
            style={{ border: `2px solid ${pos.text}44`, boxShadow: `0 0 10px ${pos.glow}` }}
          >
            {AVATAR_EMOJIS[player.position]}
          </div>
        </div>

        {/* Name */}
        <p className="font-rajdhani font-bold text-white text-sm text-center leading-tight mb-2 truncate">
          {player.name}
        </p>

        {/* Rating bar */}
        <div className="mb-2">
          <div className="h-1 rounded-full bg-white/10 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${player.rating * 10}%` }}
              transition={{ duration: 0.7, delay: Math.min(index * 0.04, 0.3) + 0.2 }}
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${pos.text}, #39FF14)`, boxShadow: `0 0 6px ${pos.glow}` }}
            />
          </div>
        </div>

        {/* Stars */}
        <div className="flex justify-center mb-2">
          <StarRating rating={player.rating} />
        </div>

        {/* Remove button */}
        {onRemove && (
          <button
            onClick={() => onRemove(player.id)}
            className="w-full py-1.5 rounded text-xs font-orbitron"
            style={{
              border: '1px solid rgba(255,50,50,0.3)',
              background: 'rgba(255,50,50,0.05)',
              color: '#ff4444',
              minHeight: 36,
              fontSize: '10px',
              letterSpacing: '0.06em',
            }}
          >
            ELIMINAR
          </button>
        )}
      </div>
    </motion.div>
  );
}
