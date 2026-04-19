import { Player, Position, TeamAssignment } from '../types';

export function generateBalancedTeams(players: Player[]): TeamAssignment {
  if (players.length < 2) {
    return { teamA: players, teamB: [] };
  }

  const teamA: Player[] = [];
  const teamB: Player[] = [];

  const gks = players.filter(p => p.position === 'GK');
  const nonGks = players.filter(p => p.position !== 'GK');

  if (gks.length === 1) {
    teamA.push(gks[0]);
  } else if (gks.length >= 2) {
    const sortedGks = [...gks].sort((a, b) => b.rating - a.rating);
    teamA.push(sortedGks[0]);
    teamB.push(sortedGks[1]);
    for (let i = 2; i < sortedGks.length; i++) {
      const scoreA = teamA.reduce((s, p) => s + p.rating, 0);
      const scoreB = teamB.reduce((s, p) => s + p.rating, 0);
      if (scoreA <= scoreB) teamA.push(sortedGks[i]);
      else teamB.push(sortedGks[i]);
    }
  }

  const positionGroups: Position[] = ['DEF', 'MID', 'FWD'];
  for (const pos of positionGroups) {
    const group = nonGks
      .filter(p => p.position === pos)
      .sort((a, b) => b.rating - a.rating);

    group.forEach((player) => {
      const scoreA = teamA.reduce((s, p) => s + p.rating, 0);
      const scoreB = teamB.reduce((s, p) => s + p.rating, 0);
      if (scoreA <= scoreB) teamA.push(player);
      else teamB.push(player);
    });
  }

  return { teamA, teamB };
}

export function getTeamRating(players: Player[]): number {
  if (players.length === 0) return 0;
  const total = players.reduce((s, p) => s + p.rating, 0);
  return Math.round((total / players.length) * 10) / 10;
}

export function getPositionCount(players: Player[], pos: Position): number {
  return players.filter(p => p.position === pos).length;
}
