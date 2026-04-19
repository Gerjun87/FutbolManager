import React, { useRef, useState, useCallback } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { useDroppable } from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import { Player, Position } from '../types';
import { PlayerToken, PlayerTokenOverlay } from './PlayerToken';

interface FieldPosition {
  playerId: string;
  x: number;
  y: number;
  team: 'A' | 'B';
}

interface SoccerFieldProps {
  teamA: Player[];
  teamB: Player[];
}

function FieldDropZone({ children, fieldRef }: { children: React.ReactNode; fieldRef: React.RefObject<HTMLDivElement | null> }) {
  const { setNodeRef } = useDroppable({ id: 'field' });
  return (
    <div
      ref={(node) => {
        setNodeRef(node);
        if (fieldRef) (fieldRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }}
      className="relative w-full h-full"
    >
      {children}
    </div>
  );
}

function distributePlayersOnField(teamA: Player[], teamB: Player[]): FieldPosition[] {
  const positions: FieldPosition[] = [];

  const placeTeam = (players: Player[], team: 'A' | 'B', side: 'top' | 'bottom') => {
    const byPos: Record<Position, Player[]> = { GK: [], DEF: [], MID: [], FWD: [] };
    players.forEach(p => byPos[p.position].push(p));

    const yByPos: Record<Position, number> = side === 'bottom'
      ? { GK: 88, DEF: 75, MID: 55, FWD: 32 }
      : { GK: 12, DEF: 25, MID: 45, FWD: 68 };

    for (const pos of ['GK', 'DEF', 'MID', 'FWD'] as Position[]) {
      const group = byPos[pos];
      if (group.length === 0) continue;
      const y = yByPos[pos];
      const spacing = 80 / (group.length + 1);
      group.forEach((player, i) => {
        positions.push({ playerId: player.id, x: 10 + spacing * (i + 1), y, team });
      });
    }
  };

  placeTeam(teamA, 'A', 'bottom');
  placeTeam(teamB, 'B', 'top');
  return positions;
}

export function SoccerField({ teamA, teamB }: SoccerFieldProps) {
  const fieldRef = useRef<HTMLDivElement | null>(null);
  const [positions, setPositions] = useState<FieldPosition[]>(() =>
    distributePlayersOnField(teamA, teamB)
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTeam, setActiveTeam] = useState<'A' | 'B' | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } })
  );

  const allPlayers = [...teamA, ...teamB];

  const resetPositions = useCallback(() => {
    setPositions(distributePlayersOnField(teamA, teamB));
  }, [teamA, teamB]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
    const pos = positions.find(p => p.playerId === String(event.active.id));
    if (pos) setActiveTeam(pos.team);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event;
    if (!fieldRef.current) { setActiveId(null); setActiveTeam(null); return; }
    const fieldRect = fieldRef.current.getBoundingClientRect();
    setPositions(prev =>
      prev.map(p => {
        if (p.playerId !== String(active.id)) return p;
        const newXpx = (p.x / 100) * fieldRect.width + delta.x;
        const newYpx = (p.y / 100) * fieldRect.height + delta.y;
        const newX = Math.max(4, Math.min(96, (newXpx / fieldRect.width) * 100));
        const newY = Math.max(4, Math.min(96, (newYpx / fieldRect.height) * 100));
        return { ...p, x: newX, y: newY };
      })
    );
    setActiveId(null);
    setActiveTeam(null);
  };

  const activePlayer = activeId ? allPlayers.find(p => p.id === activeId) : null;
  const teamARating = teamA.length > 0 ? (teamA.reduce((s, p) => s + p.rating, 0) / teamA.length).toFixed(1) : '0';
  const teamBRating = teamB.length > 0 ? (teamB.reduce((s, p) => s + p.rating, 0) / teamB.length).toFixed(1) : '0';

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full pulse-dot" style={{ background: '#39FF14' }} />
          <span className="font-orbitron text-xs font-bold uppercase tracking-widest" style={{ color: '#39FF14' }}>
            Tablero — Cancha
          </span>
        </div>
        <button
          onClick={resetPositions}
          className="neon-btn-outline text-xs px-3 py-1.5 rounded font-orbitron"
          style={{ fontSize: '10px', minHeight: 36 }}
        >
          ↺ RESET
        </button>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 justify-center text-xs font-mono-tech opacity-60">
        <span style={{ color: '#39FF14' }}>● Verde ({teamARating}★)</span>
        <span style={{ color: '#aaaaff' }}>● Blanco ({teamBRating}★)</span>
      </div>

      {/* Field */}
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div
          className="relative rounded-xl overflow-hidden w-full"
          style={{
            aspectRatio: '3/4',
            border: '2px solid rgba(57,255,20,0.3)',
            boxShadow: '0 0 24px rgba(57,255,20,0.1), inset 0 0 40px rgba(0,0,0,0.5)',
            touchAction: 'none',
          }}
        >
          {/* Grass stripes */}
          <div className="absolute inset-0 field-bg" />

          {/* Field markings SVG */}
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 300 400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ opacity: 0.6, pointerEvents: 'none' }}
          >
            <rect x="12" y="8" width="276" height="384" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" fill="none" rx="2" />
            <line x1="12" y1="200" x2="288" y2="200" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
            <circle cx="150" cy="200" r="35" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" fill="none" />
            <circle cx="150" cy="200" r="2.5" fill="rgba(255,255,255,0.7)" />
            <rect x="72" y="8" width="156" height="55" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" fill="none" />
            <rect x="108" y="8" width="84" height="22" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" fill="none" />
            <rect x="120" y="2" width="60" height="8" stroke="rgba(255,255,255,0.6)" strokeWidth="1" fill="rgba(255,255,255,0.05)" />
            <circle cx="150" cy="50" r="2" fill="rgba(255,255,255,0.7)" />
            <path d="M 110 63 A 40 40 0 0 1 190 63" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" fill="none" />
            <rect x="72" y="337" width="156" height="55" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" fill="none" />
            <rect x="108" y="370" width="84" height="22" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" fill="none" />
            <rect x="120" y="390" width="60" height="8" stroke="rgba(255,255,255,0.6)" strokeWidth="1" fill="rgba(255,255,255,0.05)" />
            <circle cx="150" cy="350" r="2" fill="rgba(255,255,255,0.7)" />
            <path d="M 110 337 A 40 40 0 0 0 190 337" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" fill="none" />
            <path d="M 12 20 A 8 8 0 0 1 20 8" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none" />
            <path d="M 280 8 A 8 8 0 0 1 288 20" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none" />
            <path d="M 12 380 A 8 8 0 0 0 20 392" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none" />
            <path d="M 280 392 A 8 8 0 0 0 288 380" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none" />
          </svg>

          {/* Team labels */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
            <div className="px-2 py-0.5 rounded text-xs font-orbitron font-bold"
              style={{ background: 'rgba(170,170,255,0.15)', color: '#aaaaff', border: '1px solid rgba(170,170,255,0.3)' }}>
              ▲ {teamBRating}★
            </div>
          </div>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
            <div className="px-2 py-0.5 rounded text-xs font-orbitron font-bold"
              style={{ background: 'rgba(57,255,20,0.1)', color: '#39FF14', border: '1px solid rgba(57,255,20,0.3)' }}>
              ▼ {teamARating}★
            </div>
          </div>

          {/* Tokens */}
          <FieldDropZone fieldRef={fieldRef}>
            <AnimatePresence>
              {positions.map((pos) => {
                const player = allPlayers.find(p => p.id === pos.playerId);
                if (!player) return null;
                return (
                  <motion.div
                    key={pos.playerId}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    style={{
                      position: 'absolute',
                      left: `${pos.x}%`,
                      top: `${pos.y}%`,
                      transform: 'translate(-50%, -50%)',
                      zIndex: activeId === pos.playerId ? 0 : 2,
                    }}
                  >
                    <PlayerToken
                      player={player}
                      team={pos.team}
                      isDragging={activeId === pos.playerId}
                    />
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </FieldDropZone>
        </div>

        <DragOverlay dropAnimation={null}>
          {activePlayer && activeTeam ? (
            <PlayerTokenOverlay player={activePlayer} team={activeTeam} />
          ) : null}
        </DragOverlay>
      </DndContext>

      <p className="text-center font-rajdhani text-xs opacity-30 tracking-wider">
        TOCÁ Y ARRASTRÁ LAS FICHAS PARA REPOSICIONAR
      </p>
    </div>
  );
}
