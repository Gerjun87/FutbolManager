import { motion, AnimatePresence } from 'framer-motion';
import { Player, Position } from '../types';
import { getTeamRating } from '../utils/matchmaking';

interface TeamPanelProps {
  name: string;
  players: Player[];
  team: 'A' | 'B';
}

const POS_ORDER: Position[] = ['GK', 'DEF', 'MID', 'FWD'];

const POS_STYLES: Record<Position, { color: string; bg: string }> = {
  GK:  { color: '#ff8c00', bg: 'rgba(255,140,0,0.1)' },
  DEF: { color: '#4499ff', bg: 'rgba(68,153,255,0.1)' },
  MID: { color: '#39FF14', bg: 'rgba(57,255,20,0.08)' },
  FWD: { color: '#ff4444', bg: 'rgba(255,68,68,0.1)' },
};

const TEAM_A_COLOR = '#39FF14';
const TEAM_B_COLOR = '#aaaaff';

function RatingDots({ rating, max = 10 }: { rating: number; max?: number }) {
  const dots = 5;
  const filled = Math.round((rating / max) * dots);
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: dots }).map((_, i) => (
        <div
          key={i}
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: i < filled ? '#39FF14' : 'rgba(255,255,255,0.1)' }}
        />
      ))}
    </div>
  );
}

export function TeamPanel({ name, players, team }: TeamPanelProps) {
  const teamColor = team === 'A' ? TEAM_A_COLOR : TEAM_B_COLOR;
  const avgRating = getTeamRating(players);

  const sortedPlayers = [...players].sort((a, b) => {
    const posA = POS_ORDER.indexOf(a.position);
    const posB = POS_ORDER.indexOf(b.position);
    if (posA !== posB) return posA - posB;
    return b.rating - a.rating;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl overflow-hidden flex flex-col"
      style={{
        background: 'linear-gradient(135deg, #0d0d0d 0%, #0a0a0a 100%)',
        border: `1px solid ${teamColor}44`,
        boxShadow: `0 0 16px ${teamColor}12`,
      }}
    >
      {/* Panel header */}
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{
          background: `linear-gradient(90deg, ${teamColor}12, transparent)`,
          borderBottom: `1px solid ${teamColor}22`,
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ background: teamColor, boxShadow: `0 0 8px ${teamColor}` }}
          />
          <span className="font-orbitron font-bold text-sm tracking-wider" style={{ color: teamColor }}>
            {name}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs opacity-40 font-orbitron" style={{ fontSize: '9px' }}>PROM</div>
            <div className="font-orbitron font-bold text-sm" style={{ color: teamColor }}>
              {avgRating}★
            </div>
          </div>
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center font-orbitron font-black text-sm"
            style={{ background: `${teamColor}15`, border: `1px solid ${teamColor}55`, color: teamColor }}
          >
            {players.length}
          </div>
        </div>
      </div>

      {/* Players list — scroll en móvil */}
      <div className="p-3 flex flex-col gap-1.5 flex-1 overflow-y-auto" style={{ maxHeight: '240px' }}>
        <AnimatePresence>
          {sortedPlayers.map((player, index) => {
            const posStyle = POS_STYLES[player.position];
            return (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, x: team === 'A' ? -12 : 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04, duration: 0.25 }}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg"
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.05)',
                }}
              >
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: `${teamColor}15`, border: `1px solid ${teamColor}44` }}
                >
                  <span className="font-orbitron font-black" style={{ fontSize: '8px', color: teamColor }}>
                    {player.number}
                  </span>
                </div>

                <span
                  className="font-orbitron font-bold flex-shrink-0"
                  style={{
                    fontSize: '8px',
                    background: posStyle.bg,
                    color: posStyle.color,
                    border: `1px solid ${posStyle.color}44`,
                    padding: '2px 4px',
                    borderRadius: '3px',
                  }}
                >
                  {player.position}
                </span>

                <span className="font-rajdhani font-semibold text-white text-xs flex-1 truncate">
                  {player.name}
                </span>

                <RatingDots rating={player.rating} />

                <span className="font-orbitron text-xs font-bold flex-shrink-0" style={{ color: teamColor, minWidth: '20px', textAlign: 'right' }}>
                  {player.rating}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {players.length === 0 && (
          <div className="text-center py-6 opacity-30">
            <span className="font-rajdhani text-sm">Sin jugadores</span>
          </div>
        )}
      </div>

      {/* Footer stats */}
      <div
        className="px-4 py-2 flex gap-3 text-center"
        style={{ borderTop: `1px solid ${teamColor}15` }}
      >
        {(['GK', 'DEF', 'MID', 'FWD'] as Position[]).map(pos => {
          const count = players.filter(p => p.position === pos).length;
          const posStyle = POS_STYLES[pos];
          return (
            <div key={pos} className="flex-1">
              <div className="font-orbitron font-black text-lg" style={{ color: posStyle.color, lineHeight: 1 }}>{count}</div>
              <div className="font-orbitron text-xs opacity-40" style={{ fontSize: '7px' }}>{pos}</div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
