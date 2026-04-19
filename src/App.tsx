import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Player, EXAMPLE_PLAYERS } from './types';
import { generateBalancedTeams } from './utils/matchmaking';
import { loadPlayers, savePlayers } from './utils/storage';
import { Header } from './components/Header';
import { AddPlayerForm } from './components/AddPlayerForm';
import { PlayerCard } from './components/PlayerCard';
import { TeamPanel } from './components/TeamPanel';
import { SoccerField } from './components/SoccerField';

type ViewTab = 'roster' | 'teams' | 'field';

export default function App() {
  const [players, setPlayers] = useState<Player[]>(() => loadPlayers());
  const [teamA, setTeamA] = useState<Player[]>([]);
  const [teamB, setTeamB] = useState<Player[]>([]);
  const [hasTeams, setHasTeams] = useState(false);
  const [activeTab, setActiveTab] = useState<ViewTab>('roster');
  const [showFieldKey, setShowFieldKey] = useState(0);

  // Persistir en localStorage cada vez que cambia el plantel
  useEffect(() => {
    savePlayers(players);
  }, [players]);

  const handleAddPlayer = useCallback((player: Player) => {
    setPlayers(prev => [...prev, player]);
    setHasTeams(false);
  }, []);

  const handleRemovePlayer = useCallback((id: string) => {
    setPlayers(prev => prev.filter(p => p.id !== id));
    setHasTeams(false);
    setTeamA([]);
    setTeamB([]);
  }, []);

  const handleLoadExamples = useCallback(() => {
    const examplePlayers: Player[] = EXAMPLE_PLAYERS.map((ep, i) => ({
      ...ep,
      id: `example-${i}-${Date.now()}`,
      number: i + 1,
    }));
    setPlayers(examplePlayers);
    setHasTeams(false);
    setTeamA([]);
    setTeamB([]);
    setActiveTab('roster');
  }, []);

  const handleSortear = useCallback(() => {
    if (players.length < 2) return;
    const { teamA: a, teamB: b } = generateBalancedTeams(players);
    setTeamA(a);
    setTeamB(b);
    setHasTeams(true);
    setShowFieldKey(k => k + 1);
    setActiveTab('teams');
  }, [players]);

  const handleClearAll = useCallback(() => {
    setPlayers([]);
    setHasTeams(false);
    setTeamA([]);
    setTeamB([]);
  }, []);

  const TABS: { id: ViewTab; label: string; icon: string; disabled?: boolean }[] = [
    { id: 'roster', label: 'PLANTEL', icon: '👥' },
    { id: 'teams',  label: 'EQUIPOS', icon: '⚡', disabled: !hasTeams },
    { id: 'field',  label: 'TABLERO', icon: '🏟️', disabled: !hasTeams },
  ];

  return (
    <div className="min-h-screen" style={{ background: '#000' }}>
      <Header playerCount={players.length} onSortear={handleSortear} hasTeams={hasTeams} />

      {/* Tab bar */}
      <div
        className="flex items-center gap-1 px-3 py-2 sticky top-[73px] z-40"
        style={{ background: '#000', borderBottom: '1px solid rgba(57,255,20,0.1)' }}
      >
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => !tab.disabled && setActiveTab(tab.id)}
            disabled={tab.disabled}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg font-orbitron font-bold tracking-widest transition-all duration-200 disabled:opacity-20 disabled:cursor-not-allowed flex-1 justify-center"
            style={{
              fontSize: '10px',
              minHeight: 40,
              ...(activeTab === tab.id
                ? {
                    background: 'rgba(57,255,20,0.15)',
                    color: '#39FF14',
                    border: '1px solid rgba(57,255,20,0.5)',
                    boxShadow: '0 0 12px rgba(57,255,20,0.3)',
                  }
                : {
                    background: 'rgba(255,255,255,0.03)',
                    color: 'rgba(255,255,255,0.4)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }),
            }}
          >
            <span className="text-base">{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
            {tab.id === 'roster' && players.length > 0 && (
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center font-orbitron font-black"
                style={{ background: '#39FF14', color: '#000', fontSize: '9px' }}
              >
                {players.length}
              </span>
            )}
          </button>
        ))}

        {/* Balance indicator */}
        {hasTeams && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg ml-1"
            style={{ background: 'rgba(57,255,20,0.06)', border: '1px solid rgba(57,255,20,0.2)', flexShrink: 0 }}
          >
            <div className="w-2 h-2 rounded-full" style={{ background: '#39FF14' }} />
            <span className="font-orbitron font-bold" style={{ fontSize: '10px', color: '#39FF14' }}>
              {teamA.length}v{teamB.length}
            </span>
            <div className="w-2 h-2 rounded-full" style={{ background: '#aaaaff' }} />
          </motion.div>
        )}
      </div>

      {/* Main content */}
      <main className="p-3 max-w-2xl mx-auto safe-bottom">
        <AnimatePresence mode="wait">

          {/* ── ROSTER TAB ── */}
          {activeTab === 'roster' && (
            <motion.div
              key="roster"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col gap-4"
            >
              {/* Add player form always visible on top */}
              <AddPlayerForm
                players={players}
                onAdd={handleAddPlayer}
                onLoadExamples={handleLoadExamples}
              />

              {/* Player list */}
              {players.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-16 gap-4"
                >
                  <div className="text-5xl">⚽</div>
                  <div className="text-center">
                    <h2
                      className="font-orbitron font-black text-xl mb-1 uppercase tracking-wider"
                      style={{ color: 'rgba(57,255,20,0.4)' }}
                    >
                      SIN JUGADORES AÚN
                    </h2>
                    <p className="font-rajdhani text-sm opacity-30">
                      Agregá jugadores o cargá los de ejemplo
                    </p>
                  </div>
                </motion.div>
              ) : (
                <div>
                  {/* Section header */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full pulse-dot" style={{ background: '#39FF14' }} />
                      <span className="font-orbitron text-xs font-bold uppercase tracking-widest" style={{ color: '#39FF14' }}>
                        Inscriptos ({players.length})
                      </span>
                    </div>
                    <button
                      onClick={handleClearAll}
                      className="text-xs font-orbitron px-3 py-1.5 rounded"
                      style={{ border: '1px solid rgba(255,50,50,0.3)', color: '#ff4444', minHeight: 36 }}
                    >
                      LIMPIAR TODO
                    </button>
                  </div>

                  {/* Cards grid — 2 cols on mobile, 3 on tablet+ */}
                  <motion.div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <AnimatePresence>
                      {players.map((player, index) => (
                        <PlayerCard
                          key={player.id}
                          player={player}
                          onRemove={handleRemovePlayer}
                          index={index}
                        />
                      ))}
                    </AnimatePresence>
                  </motion.div>

                  {/* CTA sortear */}
                  {players.length >= 2 && (
                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6 flex justify-center"
                    >
                      <button
                        onClick={handleSortear}
                        className="neon-btn px-6 py-4 rounded-xl flex items-center gap-3 w-full justify-center"
                        style={{ fontSize: '13px' }}
                      >
                        <span>⚡</span>
                        <span>SORTEAR EQUIPOS ({players.length} jugadores)</span>
                      </button>
                    </motion.div>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* ── TEAMS TAB ── */}
          {activeTab === 'teams' && hasTeams && (
            <motion.div
              key="teams"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col gap-4"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-orbitron font-black text-lg neon-text">EQUIPOS SORTEADOS</h2>
                  <p className="font-rajdhani text-xs opacity-40 mt-0.5">
                    {teamA.length + teamB.length} jug · Balanceo por posición y nivel
                  </p>
                </div>
                <button
                  onClick={handleSortear}
                  className="neon-btn-outline px-3 py-2 rounded-lg font-orbitron"
                  style={{ fontSize: '10px' }}
                >
                  ↺ RESORTEAR
                </button>
              </div>

              {/* Team panels — stacked on mobile */}
              <div className="flex flex-col gap-3">
                <TeamPanel name="EQUIPO VERDE" players={teamA} team="A" />
                <TeamPanel name="EQUIPO BLANCO" players={teamB} team="B" />
              </div>

              {/* Balance bar */}
              <BalanceBar teamA={teamA} teamB={teamB} />

              {/* CTA to field */}
              <button
                onClick={() => setActiveTab('field')}
                className="neon-btn py-4 rounded-xl flex items-center gap-3 w-full justify-center"
                style={{ fontSize: '13px' }}
              >
                <span>🏟️</span>
                <span>VER TABLERO TÁCTICO</span>
              </button>
            </motion.div>
          )}

          {/* ── FIELD TAB ── */}
          {activeTab === 'field' && hasTeams && (
            <motion.div
              key={`field-${showFieldKey}`}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-4"
            >
              {/* Team summaries */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl p-3 flex items-center gap-2"
                  style={{ background: 'rgba(57,255,20,0.05)', border: '1px solid rgba(57,255,20,0.2)' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center font-orbitron font-black text-sm flex-shrink-0"
                    style={{ background: 'rgba(57,255,20,0.15)', border: '1px solid rgba(57,255,20,0.4)', color: '#39FF14' }}>
                    {teamA.length}
                  </div>
                  <div className="min-w-0">
                    <div className="font-orbitron font-bold text-xs truncate" style={{ color: '#39FF14' }}>VERDE</div>
                    <div className="font-mono-tech text-xs opacity-50">
                      ★ {teamA.length > 0 ? (teamA.reduce((s, p) => s + p.rating, 0) / teamA.length).toFixed(1) : '0'}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl p-3 flex items-center gap-2"
                  style={{ background: 'rgba(170,170,255,0.05)', border: '1px solid rgba(170,170,255,0.2)' }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center font-orbitron font-black text-sm flex-shrink-0"
                    style={{ background: 'rgba(170,170,255,0.15)', border: '1px solid rgba(170,170,255,0.4)', color: '#aaaaff' }}>
                    {teamB.length}
                  </div>
                  <div className="min-w-0">
                    <div className="font-orbitron font-bold text-xs truncate" style={{ color: '#aaaaff' }}>BLANCO</div>
                    <div className="font-mono-tech text-xs opacity-50">
                      ★ {teamB.length > 0 ? (teamB.reduce((s, p) => s + p.rating, 0) / teamB.length).toFixed(1) : '0'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Soccer field */}
              <div className="rounded-2xl p-3"
                style={{ background: 'linear-gradient(135deg, #0a0a0a 0%, #080808 100%)', border: '1px solid rgba(57,255,20,0.15)' }}>
                <SoccerField key={showFieldKey} teamA={teamA} teamB={teamB} />
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-4 px-3 text-center" style={{ borderTop: '1px solid rgba(57,255,20,0.08)' }}>
        <p className="font-orbitron text-xs opacity-15 tracking-widest" style={{ fontSize: '9px' }}>
          ⚽ FÚTBOL MANAGER · LOS JUGADORES SE GUARDAN AUTOMÁTICAMENTE
        </p>
      </footer>
    </div>
  );
}

/* ── Balance Bar ── */
function BalanceBar({ teamA, teamB }: { teamA: Player[]; teamB: Player[] }) {
  const ratingA = teamA.reduce((s, p) => s + p.rating, 0);
  const ratingB = teamB.reduce((s, p) => s + p.rating, 0);
  const total = ratingA + ratingB || 1;
  const pctA = (ratingA / total) * 100;
  const diff = Math.abs(ratingA - ratingB);
  const isBalanced = diff <= 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl p-4"
      style={{ background: '#0a0a0a', border: '1px solid rgba(57,255,20,0.15)' }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-orbitron text-xs opacity-50 uppercase tracking-widest" style={{ fontSize: '9px' }}>
          Balance de Equipos
        </span>
        <span
          className="font-orbitron text-xs px-2 py-0.5 rounded font-bold"
          style={{
            background: isBalanced ? 'rgba(57,255,20,0.15)' : 'rgba(255,140,0,0.15)',
            color: isBalanced ? '#39FF14' : '#ff8c00',
            border: `1px solid ${isBalanced ? 'rgba(57,255,20,0.4)' : 'rgba(255,140,0,0.4)'}`,
            fontSize: '9px',
          }}
        >
          {isBalanced ? '✓ BALANCEADO' : `⚠ DIFER: ${diff}`}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-orbitron text-xs w-10 text-right" style={{ color: '#39FF14', fontSize: '10px' }}>{ratingA}pts</span>
        <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
          <motion.div
            initial={{ width: '50%' }}
            animate={{ width: `${pctA}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #39FF14, rgba(57,255,20,0.5))' }}
          />
        </div>
        <span className="font-orbitron text-xs w-10" style={{ color: '#aaaaff', fontSize: '10px' }}>{ratingB}pts</span>
      </div>
      <div className="flex justify-between mt-1">
        <span className="font-orbitron opacity-30" style={{ fontSize: '8px' }}>VERDE {teamA.length}p</span>
        <span className="font-orbitron opacity-30" style={{ fontSize: '8px' }}>BLANCO {teamB.length}p</span>
      </div>
    </motion.div>
  );
}
