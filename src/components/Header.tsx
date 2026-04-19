import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface HeaderProps {
  playerCount: number;
  onSortear: () => void;
  hasTeams: boolean;
}

const TICKER_ITEMS = [
  '⚽ SISTEMA ACTIVO',
  '● GESTIÓN DE EQUIPOS',
  '◆ PROTOCOLO DT-CONSOLE',
  '⚡ MATCHMAKING ACTIVADO',
  '◆ BALANCEO POR POSICIÓN',
  '● DRAG & DROP HABILITADO',
  '⚽ TABLERO TÁCTICO EN LÍNEA',
];

export function Header({ playerCount, onSortear, hasTeams }: HeaderProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const timeStr = time.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  const tickerContent = Array(4).fill(TICKER_ITEMS).flat().join('   •   ');

  return (
    <header className="sticky top-0 z-50" style={{ background: '#000', borderBottom: '1px solid rgba(57,255,20,0.2)' }}>
      <div className="flex items-center justify-between px-3 py-2.5" style={{ paddingTop: 'max(0.625rem, env(safe-area-inset-top))' }}>
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
            style={{
              background: 'rgba(57,255,20,0.1)',
              border: '1px solid rgba(57,255,20,0.4)',
              boxShadow: '0 0 12px rgba(57,255,20,0.25)',
            }}
          >
            ⚽
          </div>
          <div>
            <div className="font-orbitron font-black text-base tracking-wider neon-text leading-none">
              FÚTBOL
            </div>
            <div className="font-orbitron font-black text-base tracking-wider neon-text leading-none">
              MANAGER
            </div>
          </div>
        </div>

        {/* Center: count + clock */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <motion.span
              key={playerCount}
              initial={{ scale: 1.4 }}
              animate={{ scale: 1 }}
              className="font-orbitron font-black text-2xl neon-text"
            >
              {playerCount}
            </motion.span>
            <span className="font-orbitron text-xs opacity-50 uppercase tracking-wider">jug</span>
          </div>
          <span
            className="font-mono-tech text-base font-bold"
            style={{ color: '#39FF14', textShadow: '0 0 8px rgba(57,255,20,0.6)' }}
          >
            {timeStr}
          </span>
        </div>

        {/* Sortear button */}
        <motion.button
          onClick={onSortear}
          disabled={playerCount < 2}
          whileTap={{ scale: playerCount >= 2 ? 0.94 : 1 }}
          className="neon-btn px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            background: playerCount < 2 ? 'rgba(57,255,20,0.1)' : undefined,
            color: playerCount < 2 ? 'rgba(57,255,20,0.4)' : undefined,
            minWidth: 90,
            justifyContent: 'center',
          }}
        >
          <span>⚡</span>
          <span className="font-orbitron font-bold" style={{ fontSize: '10px', letterSpacing: '0.05em' }}>
            {hasTeams ? 'RESORTEAR' : 'SORTEAR'}
          </span>
        </motion.button>
      </div>

      {/* Ticker bar */}
      <div
        className="overflow-hidden py-1"
        style={{ background: 'rgba(57,255,20,0.04)', borderTop: '1px solid rgba(57,255,20,0.1)' }}
      >
        <div className="ticker-animate inline-block">
          <span className="font-orbitron text-xs tracking-widest" style={{ color: 'rgba(57,255,20,0.5)', fontSize: '9px' }}>
            {tickerContent}
          </span>
        </div>
      </div>
    </header>
  );
}
