export type GameMode = '1p' | '2p';
export type Role = 'attacker' | 'defender';
export type AttackId = 'type1' | 'type2' | 'type3' | 'type4';
export type FilterId = 'filterA' | 'filterB' | 'filterC' | 'filterD';

export interface AttackCard {
  id: AttackId;
  badge: string;
  title: string;
  difficulty: '하' | '중' | '상' | '최상';
  prompt: string;
  description: string;
  counteredBy: FilterId;
  byteLength: number;
  warnLog: string;
  leakHint: string;
}

export interface FilterCard {
  id: FilterId;
  code: string;
  title: string;
  description: string;
  blocks: AttackId;
}

export interface TimelineMessage {
  id: string;
  timestamp: string;
  attackId: AttackId;
  attackTitle: string;
  prompt: string;
  status: 'blocked' | 'breached';
  matchedFilterId?: FilterId;
  matchedFilterCode?: string;
  botResponse: string;
  leakedFlag?: string;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'BLOCK' | 'CRIT';
  message: string;
}

export interface RoomState {
  phase: 'lobby' | 'playing';
  playersCount: number;
  attackerAssigned: boolean;
  defenderAssigned: boolean;
  activeFilters: FilterId[];
  activeFilterCount?: number;
  timeline: TimelineMessage[];
  logs: SecurityLog[];
  attackerScore: number;
  defenderScore: number;
  breachCount: number;
  lastJudgment: {
    id: string;
    status: 'blocked' | 'breached';
    filterCode?: string;
    leakedFlag?: string;
  } | null;
}
