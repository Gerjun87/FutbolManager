export type Position = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface Player {
  id: string;
  name: string;
  position: Position;
  rating: number; // 1-10
  number: number;
}

export interface TeamAssignment {
  teamA: Player[];
  teamB: Player[];
}

export const POSITION_LABELS: Record<Position, string> = {
  GK: 'Arquero',
  DEF: 'Defensor',
  MID: 'Mediocampo',
  FWD: 'Delantero',
};

export const EXAMPLE_PLAYERS: Omit<Player, 'id'>[] = [
  { name: 'Rodrigo Díaz', position: 'GK', rating: 8, number: 1 },
  { name: 'Mateo Pérez', position: 'GK', rating: 7, number: 12 },
  { name: 'Lucas García', position: 'DEF', rating: 7, number: 2 },
  { name: 'Ignacio Torres', position: 'DEF', rating: 8, number: 5 },
  { name: 'Felipe Ramos', position: 'DEF', rating: 6, number: 3 },
  { name: 'Nicolás Vera', position: 'DEF', rating: 7, number: 4 },
  { name: 'Sebastián Ruiz', position: 'MID', rating: 9, number: 8 },
  { name: 'Camilo Soto', position: 'MID', rating: 6, number: 6 },
  { name: 'Andrés Castro', position: 'MID', rating: 8, number: 10 },
  { name: 'Diego Morales', position: 'MID', rating: 7, number: 7 },
  { name: 'Carlos Muñoz', position: 'FWD', rating: 9, number: 9 },
  { name: 'Tomás Reyes', position: 'FWD', rating: 8, number: 11 },
  { name: 'Javier León', position: 'FWD', rating: 7, number: 10 },
  { name: 'Pablo Cruz', position: 'DEF', rating: 6, number: 15 },
];
