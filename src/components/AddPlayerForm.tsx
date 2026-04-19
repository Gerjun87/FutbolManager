import { useState } from 'react';
import { motion } from 'framer-motion';
import { Player, Position, POSITION_LABELS } from '../types';

interface AddPlayerFormProps {
  players: Player[];
  onAdd: (player: Player) => void;
  onLoadExamples: () => void;
}

const POSITIONS: Position[] = ['GK', 'DEF', 'MID', 'FWD'];

const POS_ICONS: Record<Position, string> = {
  GK: '🧤',
  DEF: '🛡️',
  MID: '⚡',
  FWD: '🎯',
};

const POS_COLORS: Record<Position, { active: string; border: string; shadow: string; rgb: string }> = {
  GK:  { active: '#ff8c00', border: 'rgba(255,140,0,0.6)',  shadow: 'rgba(255,140,0,0.4)',  rgb: '255,140,0' },
  DEF: { active: '#4499ff', border: 'rgba(68,153,255,0.6)', shadow: 'rgba(68,153,255,0.4)', rgb: '68,153,255' },
  MID: { active: '#39FF14', border: 'rgba(57,255,20,0.6)',  shadow: 'rgba(57,255,20,0.4)',  rgb: '57,255,20' },
  FWD: { active: '#ff4444', border: 'rgba(255,68,68,0.6)',  shadow: 'rgba(255,68,68,0.4)',  rgb: '255,68,68' },
};

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const toStars = (r: number) => Math.round((r / 10) * 5);
  const fromStars = (s: number) => Math.round((s / 5) * 10);
  const displayStars = toStars(value);

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }).map((_, i) => {
          const starNum = i + 1;
          const filled = starNum <= displayStars;
          return (
            <button
              key={i}
              type="button"
              onClick={() => onChange(fromStars(starNum))}
              className="transition-transform active:scale-90"
              style={{ padding: '4px', minWidth: 36, minHeight: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <svg
                className={`w-6 h-6 ${filled ? 'star-filled' : 'star-empty'}`}
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
          );
        })}
      </div>
      <span className="text-sm font-mono-tech" style={{ color: '#39FF14' }}>
        {value}/10
      </span>
    </div>
  );
}

export function AddPlayerForm({ players, onAdd, onLoadExamples }: AddPlayerFormProps) {
  const [name, setName] = useState('');
  const [position, setPosition] = useState<Position>('MID');
  const [rating, setRating] = useState(6);
  const [error, setError] = useState('');

  const nextNumber = players.length + 1;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Ingresá un nombre'); return; }
    if (name.trim().length < 2) { setError('Mínimo 2 caracteres'); return; }

    const newPlayer: Player = {
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: name.trim(),
      position,
      rating,
      number: nextNumber,
    };

    onAdd(newPlayer);
    setName('');
    setRating(6);
    setError('');
  };

  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: 'linear-gradient(135deg, #0d0d0d 0%, #0a0a0a 100%)',
        border: '1px solid rgba(57,255,20,0.2)',
        boxShadow: '0 0 20px rgba(57,255,20,0.05)',
      }}
    >
      {/* Panel header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(57,255,20,0.1)', border: '1px solid rgba(57,255,20,0.3)' }}>
          <span className="text-sm">👤</span>
        </div>
        <span className="font-orbitron font-bold text-sm uppercase tracking-wider" style={{ color: '#39FF14' }}>
          Agregar Jugador
        </span>
        <span className="ml-auto font-orbitron text-xs opacity-30">#{nextNumber}</span>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Name field */}
        <div>
          <label className="block text-xs font-orbitron uppercase tracking-widest mb-1.5 opacity-60">
            Nombre
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(''); }}
            placeholder="Ej: Lionel Messi"
            className="w-full neon-input rounded-lg px-3 py-2.5"
            maxLength={30}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs mt-1"
              style={{ color: '#ff4444' }}
            >
              ⚠ {error}
            </motion.p>
          )}
        </div>

        {/* Position selector — 2x2 grid, big touch targets */}
        <div>
          <label className="block text-xs font-orbitron uppercase tracking-widest mb-1.5 opacity-60">
            Posición
          </label>
          <div className="grid grid-cols-2 gap-2">
            {POSITIONS.map((pos) => {
              const isActive = position === pos;
              const colors = POS_COLORS[pos];
              return (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setPosition(pos)}
                  className="flex items-center gap-2 px-3 py-3 rounded-lg text-sm font-rajdhani font-semibold transition-all duration-200"
                  style={{
                    background: isActive ? `rgba(${colors.rgb},0.15)` : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${isActive ? colors.border : 'rgba(255,255,255,0.08)'}`,
                    color: isActive ? colors.active : 'rgba(255,255,255,0.5)',
                    boxShadow: isActive ? `0 0 12px ${colors.shadow}` : 'none',
                    minHeight: 48,
                  }}
                >
                  <span className="text-lg">{POS_ICONS[pos]}</span>
                  <span>{POSITION_LABELS[pos]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Rating */}
        <div>
          <label className="block text-xs font-orbitron uppercase tracking-widest mb-1.5 opacity-60">
            Nivel
          </label>
          <StarPicker value={rating} onChange={setRating} />
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="neon-btn w-full py-3 rounded-lg font-orbitron font-bold tracking-widest"
          style={{ fontSize: '13px' }}
        >
          + SUMAR AL PARTIDO
        </button>
      </form>

      {/* Example loader */}
      <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(57,255,20,0.08)' }}>
        <button
          type="button"
          onClick={onLoadExamples}
          className="neon-btn-outline w-full py-2.5 rounded-lg font-orbitron"
          style={{ fontSize: '10px', letterSpacing: '0.06em' }}
        >
          CARGAR JUGADORES DE EJEMPLO
        </button>
      </div>
    </div>
  );
}
