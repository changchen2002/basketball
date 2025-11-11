export interface Shot {
  loc: [number, number];  // [x, y] coordinates in feet
  points: number;
}

export interface Pass {
  startLoc: [number, number];  // [x, y] coordinates in feet
  endLoc: [number, number];    // [x, y] coordinates in feet
  isCompleted: boolean;
  isPotentialAssist: boolean;
  isTurnover: boolean;
}

export interface Turnover {
  loc: [number, number];  // [x, y] coordinates in feet
}

export interface ActionTypeStats {
  totalShotAttempts: number;
  totalPoints: number;
  totalPasses: number;
  totalPotentialAssists: number;
  totalTurnovers: number;
  totalPassingTurnovers: number;
  shots: Shot[];
  passes: Pass[];
  turnovers: Turnover[];
}

export interface PlayerSummary {
  name: string;
  playerID: number;
  totalShotAttempts: number;
  totalPoints: number;
  totalPasses: number;
  totalPotentialAssists: number;
  totalTurnovers: number;
  totalPassingTurnovers: number;
  pickAndRollCount: number;
  isolationCount: number;
  postUpCount: number;
  offBallScreenCount: number;
  pickAndRoll: ActionTypeStats;
  isolation: ActionTypeStats;
  postUp: ActionTypeStats;
  offBallScreen: ActionTypeStats;
  totalShotAttemptsRank: number;
  totalPointsRank: number;
  totalPassesRank: number;
  totalPotentialAssistsRank: number;
  totalTurnoversRank: number;
  totalPassingTurnoversRank: number;
  pickAndRollCountRank: number;
  isolationCountRank: number;
  postUpCountRank: number;
  offBallScreenCountRank: number;
}

export type ActionType = 'pickAndRoll' | 'isolation' | 'postUp' | 'offBallScreen';

export const ACTION_TYPE_LABELS: Record<ActionType, string> = {
  pickAndRoll: 'Pick & Roll',
  isolation: 'Isolation',
  postUp: 'Post-up',
  offBallScreen: 'Off-Ball Screen'
};
