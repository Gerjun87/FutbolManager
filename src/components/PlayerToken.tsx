import { useDraggable } from '@dnd-kit/core';
import { Player, Position } from '../types';

interface PlayerTokenProps {
  player: Player;
  team: 'A' | 'B';
  isDragging?: boolean;
}

const POS_STYLES: Record<Position, { color: string; bg: string }> = {
  GK:  { color: '#ff8c00', bg: 'rgba(255,140,0,0.2)' },
  DEF: { color: '#4499ff', bg: 'rgba(68,153,255,0.2)' },
  MID: { color: '#39FF14', bg: 'rgba(57,255,20,0.15)' },
  FWD: { color: '#ff4444', bg: 'rgba(255,68,68,0.2)' },
};

const POS_EMOJI: Record<Position, string> = {
  GK: '🧤', DEF: '🛡️', MID: '⚡', FWD: '🎯',
};

const TEAM_A_COLOR = '#39FF14';
const TEAM_B_COLOR = '#aaaaff';

export function PlayerToken({ player, team, isDragging = false }: PlayerTokenProps) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: player.id,
  });

  const teamColor = team === 'A' ? TEAM_A_COLOR : TEAM_B_COLOR;
  const posStyle = POS_STYLES[player.position];

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`player-token ${team === 'A' ? 'team-green' : 'team-white'}`}
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          background: `radial-gradient(circle at 35% 35%, ${teamColor}30, #111)`,
          border: `2px solid ${teamColor}`,
          boxShadow: isDragging
            ? `0 0 20px ${teamColor}, 0 0 40px ${teamColor}60`
            : `0 0 10px ${teamColor}80`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 0,
          opacity: isDragging ? 0.3 : 1,
          transition: 'opacity 0.15s',
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        <span style={{ fontSize: 13, lineHeight: 1 }}>{POS_EMOJI[player.position]}</span>
        <span style={{
          fontSize: 7,
          fontFamily: 'Orbitron, sans-serif',
          fontWeight: 900,
          color: teamColor,
          lineHeight: 1,
          textShadow: `0 0 6px ${teamColor}`,
          maxWidth: 34,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          textAlign: 'center',
        }}>
          {player.name.split(' ')[0].substring(0, 7).toUpperCase()}
        </span>
      </div>
    </div>
  );
}

export function PlayerTokenOverlay({ player, team }: { player: Player; team: 'A' | 'B' }) {
  const teamColor = team === 'A' ? TEAM_A_COLOR : TEAM_B_COLOR;

  return (
    <div className="drag-overlay" style={{ touchAction: 'none' }}>
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: `radial-gradient(circle at 35% 35%, ${teamColor}40, #111)`,
          border: `2px solid ${teamColor}`,
          boxShadow: `0 0 24px ${teamColor}, 0 0 48px ${teamColor}60`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
        }}
      >
        <span style={{ fontSize: 15, lineHeight: 1 }}>{(['GK','DEF','MID','FWD'] as Position[]).includes(player.position) ? { GK: '🧤', DEF: '🛡️', MID: '⚡', FWD: '🎯' }[player.position] : '⚽'}</span>
        <span style={{
          fontSize: 7,
          fontFamily: 'Orbitron, sans-serif',
          fontWeight: 900,
          color: teamColor,
          lineHeight: 1,
        }}>
          {player.name.split(' ')[0].substring(0, 7).toUpperCase()}
        </span>
      </div>
    </div>
  );
}
